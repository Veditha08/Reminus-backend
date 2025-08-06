const { db, admin } = require('../config/firebase');

class FirestoreService {
  constructor() {
    this.messagesCollection = 'messages';
    this.usersCollection = 'users';
  }

  // Message operations
  async createMessage(messageData) {
    try {
      const messageRef = await db.collection(this.messagesCollection).add({
        ...messageData,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      return {
        id: messageRef.id,
        ...messageData
      };
    } catch (error) {
      console.error('Error creating message:', error);
      throw new Error('Failed to create message');
    }
  }

  async getMessages(limit = 50) {
    try {
      const snapshot = await db.collection(this.messagesCollection)
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

      const messages = [];
      snapshot.forEach(doc => {
        messages.push({
          id: doc.id,
          ...doc.data()
        });
      });

      return messages.reverse(); // Return in chronological order
    } catch (error) {
      console.error('Error getting messages:', error);
      throw new Error('Failed to get messages');
    }
  }

  async getMessageById(messageId) {
    try {
      const doc = await db.collection(this.messagesCollection).doc(messageId).get();
      
      if (!doc.exists) {
        throw new Error('Message not found');
      }

      return {
        id: doc.id,
        ...doc.data()
      };
    } catch (error) {
      console.error('Error getting message by ID:', error);
      throw new Error('Failed to get message');
    }
  }

  async updateMessage(messageId, updateData) {
    try {
      await db.collection(this.messagesCollection).doc(messageId).update({
        ...updateData,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return { id: messageId, ...updateData };
    } catch (error) {
      console.error('Error updating message:', error);
      throw new Error('Failed to update message');
    }
  }

  async deleteMessage(messageId) {
    try {
      await db.collection(this.messagesCollection).doc(messageId).delete();
      return { success: true, id: messageId };
    } catch (error) {
      console.error('Error deleting message:', error);
      throw new Error('Failed to delete message');
    }
  }

  // User operations
  async createUser(userData) {
    try {
      const userRef = await db.collection(this.usersCollection).add({
        ...userData,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return {
        id: userRef.id,
        ...userData
      };
    } catch (error) {
      console.error('Error creating user:', error);
      throw new Error('Failed to create user');
    }
  }

  async getUserById(userId) {
    try {
      const doc = await db.collection(this.usersCollection).doc(userId).get();
      
      if (!doc.exists) {
        throw new Error('User not found');
      }

      return {
        id: doc.id,
        ...doc.data()
      };
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw new Error('Failed to get user');
    }
  }

  async getUserByEmail(email) {
    try {
      const snapshot = await db.collection(this.usersCollection)
        .where('email', '==', email)
        .limit(1)
        .get();

      if (snapshot.empty) {
        return null;
      }

      const doc = snapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      };
    } catch (error) {
      console.error('Error getting user by email:', error);
      throw new Error('Failed to get user by email');
    }
  }

  async updateUser(userId, updateData) {
    try {
      await db.collection(this.usersCollection).doc(userId).update({
        ...updateData,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return { id: userId, ...updateData };
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error('Failed to update user');
    }
  }

  // Real-time listeners (for future use)
  onMessageAdded(callback) {
    return db.collection(this.messagesCollection)
      .orderBy('createdAt', 'desc')
      .limit(1)
      .onSnapshot(snapshot => {
        snapshot.docChanges().forEach(change => {
          if (change.type === 'added') {
            callback({
              id: change.doc.id,
              ...change.doc.data()
            });
          }
        });
      });
  }

  // Utility methods
  async getCollectionStats(collectionName) {
    try {
      const snapshot = await db.collection(collectionName).get();
      return {
        total: snapshot.size,
        collection: collectionName
      };
    } catch (error) {
      console.error(`Error getting ${collectionName} stats:`, error);
      throw new Error(`Failed to get ${collectionName} stats`);
    }
  }
}

module.exports = new FirestoreService(); 