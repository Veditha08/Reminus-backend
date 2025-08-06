# Firebase Firestore Backend Setup

## Prerequisites

1. **Firebase Project**: Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. **Firestore Database**: Enable Firestore in your Firebase project
3. **Service Account**: Generate a service account key for server-side access

## Step 1: Get Firebase Service Account Key

1. Go to your Firebase project console
2. Click on the gear icon (⚙️) next to "Project Overview"
3. Select "Project settings"
4. Go to the "Service accounts" tab
5. Click "Generate new private key"
6. Download the JSON file (keep it secure!)

## Step 2: Configure Environment Variables

1. Copy `env.example` to `.env`:
   ```bash
   cp env.example .env
   ```

2. Update `.env` with your Firebase service account values:
   ```env
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour actual private key here\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL="your-service-account-email@your-project-id.iam.gserviceaccount.com"
   FIREBASE_PROJECT_ID="your-project-id"
   ```

## Step 3: Update Firebase Configuration

Update `config/firebase.js` with your actual project details:

```javascript
const serviceAccount = {
  type: "service_account",
  project_id: "your-actual-project-id",
  private_key_id: "your-actual-private-key-id",
  private_key: process.env.FIREBASE_PRIVATE_KEY,
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  client_id: "your-actual-client-id",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/your-service-account-email%40your-project-id.iam.gserviceaccount.com"
};
```

## Step 4: Install Dependencies

```bash
npm install
```

## Step 5: Start the Server

```bash
npm run dev
```

## API Endpoints

### Messages
- `GET /api/messages` - Get all messages
- `GET /api/messages/:id` - Get message by ID
- `POST /api/messages` - Create new message
- `PUT /api/messages/:id` - Update message
- `DELETE /api/messages/:id` - Delete message

### Users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/email/:email` - Get user by email
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `GET /api/users/stats/overview` - Get user statistics

## Example API Usage

### Create a Message
```bash
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Hello, world!",
    "sender": "user",
    "userId": "user123"
  }'
```

### Get All Messages
```bash
curl http://localhost:5000/api/messages
```

### Create a User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "displayName": "John Doe",
    "uid": "firebase-uid-123"
  }'
```

## Security Best Practices

1. **Never commit service account keys** to version control
2. **Use environment variables** for sensitive data
3. **Set up Firestore security rules** in Firebase Console
4. **Implement authentication middleware** for protected routes
5. **Validate input data** on all endpoints

## Firestore Security Rules Example

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Messages collection
    match /messages/{messageId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                   request.auth.uid == resource.data.userId;
    }
    
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && 
                        request.auth.uid == userId;
    }
  }
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

## Development Tips

1. **Use Firebase Emulator** for local development:
   ```bash
   firebase emulators:start --only firestore
   ```

2. **Enable Firestore logging** for debugging:
   ```javascript
   db.settings({
     ignoreUndefinedProperties: true
   });
   ```

3. **Test API endpoints** using tools like Postman or curl

## Troubleshooting

- **Firebase connection error**: Check service account credentials
- **CORS errors**: Ensure CORS is properly configured
- **Authentication errors**: Verify Firebase project settings
- **Permission denied**: Check Firestore security rules 