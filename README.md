# AWS Utilities API

A comprehensive Node.js Express API for managing AWS resources across multiple accounts, specifically designed for batch operations on IAM users, EC2 instances, Lambda functions, and S3 buckets.

## 🚀 Features

- **Multi-Account AWS Management**: Supports operations across multiple AWS root accounts
- **IAM Management**: Create users, groups, policies, and manage attachments
- **EC2 Operations**: Bulk terminate EC2 instances across accounts
- **Lambda Management**: Delete Lambda functions in bulk
- **S3 Operations**: Clean up S3 buckets and their contents
- **User Generation**: Generate users from participant data with secure passwords
- **CSV Export**: Export user credentials to CSV files

## 📋 Prerequisites

- Node.js (v14 or higher)
- AWS Account(s) with programmatic access
- Proper IAM permissions for the operations you intend to perform

## 🛠️ Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd aws-utils
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory and configure your AWS credentials.

4. Configure root users:
Update the `rootusers` array in each service file (`lib/IAM.js`, `lib/ec2.js`, `lib/lambda.js`, `lib/s3.js`) with your AWS account details:

```javascript
const rootusers = [
    {
        name: "account1",
        accessKey: "YOUR_ACCESS_KEY",
        secretKey: "YOUR_SECRET_KEY",
        id: "ACCOUNT_ID",
    },
    // Add more accounts as needed
];
```

## 🚀 Usage

Start the server:
```bash
npm start
# or
node app.js
```

The server will start on port 5000: `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000
```

### Endpoints

#### Health Check
- **GET /** - Simple health check endpoint
  - **Response**: `"Hello World"`

---

### IAM Operations

#### Create Cloudverse Users
- **POST /createCloudverseUsers**
- **Description**: Creates IAM users based on participant data across multiple AWS accounts
- **Response**:
  ```json
  {
    "users": [/* array of created users */]
  }
  ```

#### Create Cloudverse Groups
- **POST /createCloudverseGroups**
- **Description**: Creates a "cloudverse" IAM group in AWS accounts
- **Response**:
  ```json
  {
    "result": "Group creation result"
  }
  ```

#### Create Cloudverse Policies
- **POST /createCloudversePolicies**
- **Description**: Creates custom IAM policies for the cloudverse environment
- **Response**:
  ```json
  {
    "result": "Policy creation result"
  }
  ```

#### Attach Policy to Group
- **POST /attachPolicyToGroup**
- **Description**: Attaches the "cloudverse-iam2" policy to the "cloudverse" group
- **Response**:
  ```json
  {
    "result": "Policy attachment result"
  }
  ```

#### Detach Policy from Group
- **POST /detachPolicyFromGroup**
- **Description**: Detaches the "cloudverse-iam2" policy from the "cloudverse" group
- **Response**:
  ```json
  {
    "result": "Policy detachment result"
  }
  ```

#### Edit Policy
- **POST /editPolicy**
- **Description**: Modifies existing IAM policies
- **Response**:
  ```json
  {
    "result": "Policy edit result"
  }
  ```

#### Delete All Users
- **POST /deleteAllUsers**
- **Description**: Removes all IAM users from the configured AWS accounts
- **Response**:
  ```json
  {
    "result": "User deletion result"
  }
  ```

---

### EC2 Operations

#### Delete All Instances
- **POST /deleteAllInstances**
- **Description**: Terminates all EC2 instances across configured AWS accounts
- **Response**:
  ```json
  {
    "result": "Instance termination result"
  }
  ```

---

### Lambda Operations

#### Delete All Functions
- **POST /deleteAllFunctions**
- **Description**: Deletes all Lambda functions across configured AWS accounts
- **Response**:
  ```json
  {
    "result": "Function deletion result"
  }
  ```

---

### S3 Operations

#### Delete All Buckets
- **POST /deleteAllBuckets**
- **Description**: Empties and deletes all S3 buckets across configured AWS accounts
- **Response**:
  ```json
  {
    "result": "Bucket deletion result"
  }
  ```

---

### Utility Operations

#### Add Account IDs
- **POST /addAccountIds**
- **Description**: Adds account IDs to participant data
- **Response**:
  ```json
  {
    "result": "Account ID addition result"
  }
  ```

## 🗂️ Project Structure

```
aws-utils/
├── app.js                 # Main Express application
├── package.json          # Dependencies and scripts
├── README.md             # This file
├── jsontocsv.py          # Python utility for CSV conversion
├── credentials/          # Generated CSV files with user credentials
│   ├── atharv.csv
│   ├── gaurav.csv
│   ├── parag.csv
│   ├── sandesh.csv
│   ├── satej.csv
│   └── shreyas.csv
└── lib/                  # Core functionality modules
    ├── IAM.js            # IAM operations
    ├── ec2.js            # EC2 operations
    ├── lambda.js         # Lambda operations
    ├── s3.js             # S3 operations
    └── utils/
        └── user.js       # User generation utilities
```

## 🔧 Configuration

### Required Files

1. **participants.json** - Contains participant data for user generation
   ```json
   {
     "participants": [
       {
         "Email": "user@example.com",
         "Name": "User Name"
       }
     ]
   }
   ```

2. **Environment Variables** - Create a `.env` file:
   ```env
   AWS_REGION=ap-south-1
   # Add other environment variables as needed
   ```

### AWS Permissions

Ensure your AWS accounts have the following permissions:
- IAM: Full access for user, group, and policy management
- EC2: Terminate instances permission
- Lambda: Delete functions permission
- S3: Full bucket access including delete permissions

## ⚠️ Security Considerations

- **Root Access**: This tool requires AWS root account credentials for cross-account operations
- **Destructive Operations**: Many endpoints perform bulk deletion operations - use with caution
- **Password Generation**: Automatically generates secure passwords for IAM users
- **Credential Storage**: User credentials are exported to CSV files in the `credentials/` directory

## 🔍 Error Handling

All endpoints include comprehensive error handling:
- Detailed error messages in response
- Console logging for debugging
- 500 status codes for server errors
- Graceful handling of AWS service errors

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly (especially with AWS operations)
5. Submit a pull request

## ⚖️ License

This project is licensed under the ISC License.

## ⚠️ Disclaimer

This tool performs destructive operations on AWS resources. Always test in a development environment first and ensure you have proper backups. Use at your own risk.

## 📞 Support

For issues and questions:
1. Check the console logs for detailed error messages
2. Verify AWS credentials and permissions
3. Ensure all required configuration files are present
4. Test with a single account before multi-account operations