const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
let firebaseApp;
let db;

try {
  // Check if Firebase is already initialized
  if (admin.apps.length === 0) {
    // Check if we have the required environment variables
    const hasFirebaseConfig = process.env.FIREBASE_PRIVATE_KEY && 
                             process.env.FIREBASE_CLIENT_EMAIL && 
                             process.env.FIREBASE_PROJECT_ID;

    if (hasFirebaseConfig) {
      // Service account configuration from environment variables
      const serviceAccount = {
        type: "service_account",
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: "https://accounts.google.com/o/oauth2/auth",
        token_uri: "https://oauth2.googleapis.com/token",
        auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
        client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL
      };

      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: `https://${process.env.FIREBASE_PROJECT_ID}.firebaseio.com`
      });

      console.log('✅ Firebase Admin SDK initialized successfully');
    } else {
      // For development without Firebase, create a mock setup
      console.log('⚠️  Firebase credentials not found. Running in development mode without Firebase.');
      console.log('📝 To enable Firebase, set the following environment variables:');
      console.log('   - FIREBASE_PRIVATE_KEY');
      console.log('   - FIREBASE_CLIENT_EMAIL');
      console.log('   - FIREBASE_PROJECT_ID');
      
      // Create a mock Firebase app for development
      firebaseApp = {
        name: 'mock-firebase-app',
        options: { projectId: 'mock-project' }
      };
      
      // Mock Firestore
      db = {
        collection: (name) => ({
          add: async (data) => ({ id: 'mock-id', ...data }),
          get: async () => ({ docs: [] }),
          doc: (id) => ({
            get: async () => ({ exists: false, data: () => null }),
            set: async (data) => ({ id, ...data }),
            update: async (data) => ({ id, ...data }),
            delete: async () => ({ id })
          })
        })
      };
      
      console.log('🔧 Mock Firebase services initialized for development');
    }
  } else {
    firebaseApp = admin.app();
    console.log('✅ Firebase Admin SDK already initialized');
  }
} catch (error) {
  console.error('❌ Error initializing Firebase Admin SDK:', error.message);
  
  // Create mock services for development
  firebaseApp = {
    name: 'mock-firebase-app',
    options: { projectId: 'mock-project' }
  };
  
  db = {
    collection: (name) => ({
      add: async (data) => ({ id: 'mock-id', ...data }),
      get: async () => ({ docs: [] }),
      doc: (id) => ({
        get: async () => ({ exists: false, data: () => null }),
        set: async (data) => ({ id, ...data }),
        update: async (data) => ({ id, ...data }),
        delete: async () => ({ id })
      })
    })
  };
  
  console.log('🔧 Mock Firebase services initialized due to error');
}

// Initialize Firestore if not already done
if (!db && firebaseApp && firebaseApp.name !== 'mock-firebase-app') {
  db = admin.firestore();
  
  // Configure Firestore settings (optional)
  const settings = {
    ignoreUndefinedProperties: true
  };
  
  db.settings(settings);
}

module.exports = {
  admin,
  db,
  firebaseApp
}; 