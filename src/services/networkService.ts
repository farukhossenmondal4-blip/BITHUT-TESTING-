import { 
  doc, 
  getDoc, 
  updateDoc, 
  increment, 
  addDoc, 
  setDoc,
  collection, 
  serverTimestamp,
  runTransaction,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const COMMISSION_RATES = [0.10, 0.05, 0.03, 0.02, 0.01, 0.005, 0.003, 0.002, 0.001];

// Binary Matching percentage (e.g. 10% of weaker leg balance)
const BINARY_MATCH_RATE = 0.10;

/**
 * Find the next available slot in the binary tree using extreme-left spillover.
 */
export const findBinaryPlacement = async (sponsorId: string): Promise<{ parentId: string, position: 'left' | 'right' }> => {
  let currentId = sponsorId;
  
  while (true) {
    try {
      const userSnap = await getDoc(doc(db, 'users', currentId));
      if (!userSnap.exists()) break;
      
      const data = userSnap.data();
      
      if (!data.leftId) {
        return { parentId: currentId, position: 'left' };
      } else if (!data.rightId) {
        return { parentId: currentId, position: 'right' };
      } else {
        // Simple automated spillover down the left leg
        currentId = data.leftId;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${currentId}`);
    }
  }
  
  return { parentId: sponsorId, position: 'left' };
};

/**
 * Set up the binary relationship and propagate counts.
 */
export const updateBinaryTree = async (newUserId: string, binaryParentId: string, position: 'left' | 'right') => {
  // 1. Update the parent's pointer
  const parentRef = doc(db, 'users', binaryParentId);
  try {
    await updateDoc(parentRef, {
      [position === 'left' ? 'leftId' : 'rightId']: newUserId
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${binaryParentId}`);
  }

  // 2. Propagate counts up
  let currentParentId = binaryParentId;
  let currentPosition = position;

  while (currentParentId) {
    const ref = doc(db, 'users', currentParentId);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) break;

      const field = currentPosition === 'left' ? 'leftCount' : 'rightCount';
      await updateDoc(ref, {
        [field]: increment(1)
      });

      const data = snap.data();
      currentPosition = data.binaryPosition;
      currentParentId = data.binaryParentId;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${currentParentId}`);
    }
  }
};

/**
 * Distribute Unilevel/Matrix commissions (9 levels deep).
 */
export const distributeCommissions = async (userId: string, amount: number, userName: string, type: 'reservation_commission' | 'yield_commission' = 'reservation_commission') => {
  let currentUserId = userId;
  try {
    const userSnap = await getDoc(doc(db, 'users', currentUserId));
    if (!userSnap.exists()) return;
    
    let currentSponsorId = userSnap.data().sponsorId;

    // We take the first 9 levels
    for (let i = 0; i < COMMISSION_RATES.length; i++) {
      if (!currentSponsorId) break;

      const sponsorRef = doc(db, 'users', currentSponsorId);
      
      await runTransaction(db, async (transaction) => {
        const sponsorSnap = await transaction.get(sponsorRef);
        if (!sponsorSnap.exists()) return;

        const sponsorData = sponsorSnap.data();
        const directs = sponsorData.directsCount || 0;
        const team = (sponsorData.leftCount || 0) + (sponsorData.rightCount || 0);
        
        // LEVEL QUALIFICATION RULES (Flow Logic)
        let isQualified = false;
        const level = i + 1;

        if (level === 1) {
          isQualified = true; // Level 1 (Directs) always pays
        } else if (level === 2) {
          isQualified = directs >= 2 || team >= 5; // Easier qualification
        } else if (level === 3 || level === 4) {
          isQualified = directs >= 3 || team >= 10;
        } else {
          isQualified = team >= 20;
        }

        if (isQualified) {
          // Adjust rates for reservation (principal) vs yield
          let rate = COMMISSION_RATES[i];
          if (type === 'reservation_commission') {
             // For reservation (principal), we use 1/5th of the standard rate to keep it sustainable
             // e.g. 2% for Level 1, 1% for Level 2, etc.
             rate = rate * 0.2; 
          }
          
          const commissionAmount = amount * rate;

          if (commissionAmount > 0) {
            transaction.update(sponsorRef, {
              walletBalance: increment(commissionAmount),
              totalEarnings: increment(commissionAmount)
            });

            const txRef = doc(collection(db, 'transactions'));
            transaction.set(txRef, {
              userId: currentSponsorId,
              fromUser: userId,
              fromUserName: userName,
              type: 'referral_bonus',
              subtype: type,
              amount: commissionAmount,
              level: level,
              status: 'completed',
              txHash: '0x' + Math.random().toString(16).slice(2, 42),
              createdAt: serverTimestamp()
            });
          }
        }
      }).catch((error) => {
        handleFirestoreError(error, OperationType.WRITE, `commissions/${currentSponsorId}`);
      });

      const nextSponsorSnap = await getDoc(sponsorRef);
      if (!nextSponsorSnap.exists()) break;
      currentSponsorId = nextSponsorSnap.data().sponsorId;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${currentUserId}`);
  }
};

/**
 * Handle direct referral bonuses on deposits.
 */
export const handleDepositBonus = async (userId: string, depositAmount: number, userName: string) => {
  try {
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (!userSnap.exists()) return;
    
    const sponsorId = userSnap.data().sponsorId;
    if (!sponsorId) return;

    const sponsorRef = doc(db, 'users', sponsorId);
    const sponsorSnap = await getDoc(sponsorRef);

    if (sponsorSnap.exists()) {
      const bonusAmount = depositAmount * 0.18; // 18% direct referral bonus
      
      await updateDoc(sponsorRef, {
        walletBalance: increment(bonusAmount),
        totalEarnings: increment(bonusAmount)
      });

      await addDoc(collection(db, 'transactions'), {
        userId: sponsorId,
        fromUser: userId,
        fromUserName: userName,
        type: 'referral_bonus',
        subtype: 'deposit_bonus',
        amount: bonusAmount,
        status: 'completed',
        txHash: '0x' + Math.random().toString(16).slice(2, 42),
        createdAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `deposit_bonus/${userId}`);
  }
};

/**
 * Distribute Binary volume points and check for matching bonuses.
 */
export const DEPOSIT_LIMITS = { min: 30, max: 5000 };
export const WITHDRAW_LIMITS = { min: 100, max: 300 };

export const requestDeposit = async (userId: string, amount: number, userName: string, txHash: string, screenshotUrl: string) => {
  if (amount < DEPOSIT_LIMITS.min || amount > DEPOSIT_LIMITS.max) {
    throw new Error(`Deposit must be between ${DEPOSIT_LIMITS.min} and ${DEPOSIT_LIMITS.max} USDT`);
  }

  const txRef = doc(collection(db, 'transactions'));
  
  try {
    await setDoc(txRef, {
        userId,
        fromUser: userId,
        fromUserName: userName,
        type: 'deposit',
        amount,
        txHash,
        screenshotUrl,
        network: 'TRC20',
        status: 'pending',
        createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'transactions');
  }
};

export const submitKYC = async (userId: string, fullName: string, idType: string, idNumber: string, documentUrl: string) => {
  const kycRef = doc(db, 'kyc', userId);
  await setDoc(kycRef, {
    userId,
    fullName,
    idType,
    idNumber,
    documentUrl,
    status: 'pending',
    createdAt: serverTimestamp()
  });
};

export const requestWithdrawal = async (userId: string, amount: number, walletAddress: string, userName: string) => {
  if (amount < WITHDRAW_LIMITS.min || amount > WITHDRAW_LIMITS.max) {
    throw new Error(`Withdrawal must be between ${WITHDRAW_LIMITS.min} and ${WITHDRAW_LIMITS.max} USDT`);
  }

  const userRef = doc(db, 'users', userId);
  
  try {
    await runTransaction(db, async (transaction) => {
      const userSnap = await transaction.get(userRef);
      if (!userSnap.exists()) throw new Error("User record missing");
      
      const balance = userSnap.data().walletBalance || 0;
      if (balance < amount) throw new Error("Insufficient wallet balance");

      // Deduct immediately to prevent double spending
      transaction.update(userRef, {
        walletBalance: increment(-amount)
      });

      const txRef = doc(collection(db, 'transactions'));
      transaction.set(txRef, {
        userId,
        fromUser: userId,
        fromUserName: userName,
        type: 'withdrawal',
        amount: -amount,
        network: 'TRC20',
        status: 'pending',
        walletAddress,
        createdAt: serverTimestamp(),
        processTimeHours: 12
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/withdraw`);
  }
};

export const approveTransaction = async (txId: string) => {
  const txRef = doc(db, 'transactions', txId);
  try {
    await runTransaction(db, async (transaction) => {
      const txSnap = await transaction.get(txRef);
      if (!txSnap.exists()) throw new Error("Transaction not found");
      
      const data = txSnap.data();
      if (data.status !== 'pending') throw new Error("Transaction already processed");

      if (data.type === 'deposit') {
        const userRef = doc(db, 'users', data.userId);
        transaction.update(userRef, {
          walletBalance: increment(data.amount)
        });
      }
      // Withdrawal was already deducted on request

      transaction.update(txRef, { status: 'completed', approvedAt: serverTimestamp() });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `transactions/${txId}/approve`);
  }
};

export const getUserByReferralCode = async (code: string) => {
  const q = query(collection(db, "users"), where("referralCode", "==", code.toUpperCase()));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
};

export const getNextMemberId = async () => {
  const counterRef = doc(db, 'counters', 'users');
  let memberId = "BITHUT001";
  
  try {
    await runTransaction(db, async (transaction) => {
      const counterSnap = await transaction.get(counterRef);
      let count = 1;

      if (counterSnap.exists()) {
        count = (counterSnap.data().count || 0) + 1;
      }

      transaction.set(counterRef, { count }, { merge: true });
      memberId = `BITHUT${count.toString().padStart(3, '0')}`;
    });
  } catch (error) {
    console.error("Error generating member ID:", error);
  }
  
  return memberId;
};

export const purchaseNFT = async (userId: string, price: number, level: string, userName: string) => {
  const userRef = doc(db, 'users', userId);
  try {
    await runTransaction(db, async (transaction) => {
      const userSnap = await transaction.get(userRef);
      if (!userSnap.exists()) throw new Error("User does not exist");
      
      const balance = userSnap.data().walletBalance || 0;
      if (balance < price) throw new Error("Insufficient balance");

      transaction.update(userRef, {
        walletBalance: increment(-price)
      });

      const txRef = doc(collection(db, 'transactions'));
      transaction.set(txRef, {
        userId,
        fromUser: userId,
        fromUserName: userName,
        type: 'staking_reward',
        subtype: 'reservation_purchase',
        amount: -price,
        status: 'completed',
        createdAt: serverTimestamp()
      });
    });

    // Handle bonuses
    await handleDepositBonus(userId, price, userName);
    await distributeCommissions(userId, price, userName, 'reservation_commission');
    await addBinaryVolume(userId, price);

  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/purchase`);
  }
};

export const sellNFT = async (userId: string, profit: number, totalReturn: number, userName: string) => {
  const userRef = doc(db, 'users', userId);
  try {
    await runTransaction(db, async (transaction) => {
      transaction.update(userRef, {
        walletBalance: increment(totalReturn),
        totalEarnings: increment(profit)
      });

      const txRef = doc(collection(db, 'transactions'));
      transaction.set(txRef, {
        userId,
        fromUser: userId,
        fromUserName: userName,
        type: 'staking_reward',
        subtype: 'reservation_yield',
        amount: totalReturn,
        status: 'completed',
        createdAt: serverTimestamp()
      });
    });

    // Distribute yield commissions
    await distributeCommissions(userId, profit, userName, 'yield_commission');

  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${userId}/sell`);
  }
};

export const registerUserMLM = async (userId: string, sponsorCode: string) => {
  let sponsorId = "";
  let binaryParentId = "";
  let binaryPosition: 'left' | 'right' = 'left';

  if (sponsorCode) {
    const sponsor = await getUserByReferralCode(sponsorCode);
    if (sponsor) {
      sponsorId = sponsor.id;
      const placement = await findBinaryPlacement(sponsorId);
      binaryParentId = placement.parentId;
      binaryPosition = placement.position;
      
      // Update sponsor direct count
      await updateDoc(doc(db, "users", sponsorId), {
        directsCount: increment(1)
      });
      
      // Update binary tree
      await updateBinaryTree(userId, binaryParentId, binaryPosition);
    }
  }

  return { sponsorId, binaryParentId, binaryPosition };
};

export const addBinaryVolume = async (userId: string, volume: number) => {
  try {
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (!userSnap.exists()) return;

    let currentParentId = userSnap.data().binaryParentId;
    let currentPosition = userSnap.data().binaryPosition;

    while (currentParentId) {
      const sponsorRef = doc(db, 'users', currentParentId);
      
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(sponsorRef);
        if (!snap.exists()) return;

        const data = snap.data();
        const field = currentPosition === 'left' ? 'leftPoints' : 'rightPoints';
        
        const newLeft = currentPosition === 'left' ? (data.leftPoints || 0) + volume : (data.leftPoints || 0);
        const newRight = currentPosition === 'right' ? (data.rightPoints || 0) + volume : (data.rightPoints || 0);

        const matchable = Math.min(newLeft, newRight);
        let matchPayout = 0;
        
        let updateData: any = {
          [field]: increment(volume)
        };

        if (matchable > 0) {
          matchPayout = matchable * BINARY_MATCH_RATE;
          updateData.leftPoints = newLeft - matchable;
          updateData.rightPoints = newRight - matchable;
          updateData.walletBalance = increment(matchPayout);
          updateData.totalEarnings = increment(matchPayout);
        }

        transaction.update(sponsorRef, updateData);

        if (matchPayout > 0) {
          const txRef = doc(collection(db, 'transactions'));
          transaction.set(txRef, {
            userId: currentParentId,
            type: 'referral_bonus',
            subtype: 'binary_matching',
            amount: matchPayout,
            status: 'completed',
            txHash: '0x' + Math.random().toString(16).slice(2, 42),
            createdAt: serverTimestamp()
          });
        }
      }).catch((error) => {
        handleFirestoreError(error, OperationType.WRITE, `binary_volume/${currentParentId}`);
      });

      const nextSnap = await getDoc(sponsorRef);
      if (!nextSnap.exists()) break;
      currentPosition = nextSnap.data().binaryPosition;
      currentParentId = nextSnap.data().binaryParentId;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${userId}`);
  }
};
