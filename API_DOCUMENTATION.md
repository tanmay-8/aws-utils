# AWS Utils API Documentation

## Table of Contents
- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Endpoints](#endpoints)
- [Data Models](#data-models)
- [Examples](#examples)
- [SDK Integration](#sdk-integration)

---

## Authentication

This API operates using AWS SDK v3 with configured credentials for multiple root accounts. Authentication is handled internally through the configured `rootusers` array.

### Configuration
```javascript
const rootusers = [
    {
        name: "account-name",
        accessKey: "AKIA...",
        secretKey: "secret...",
        id: "123456789012",
    }
];
```

---

## Error Handling

### Standard Error Response
```json
{
  "error": "Internal Server Error",
  "details": "Specific error message"
}
```

### HTTP Status Codes
- `200` - Success
- `500` - Internal Server Error
- `400` - Bad Request (if validation is added)

---

## Rate Limiting

Currently no rate limiting is implemented. Be mindful of AWS API rate limits when making bulk operations.

---

## Endpoints

### Health Check

#### `GET /`
Simple health check endpoint.

**Response:**
```
"Hello World"
```

---

### IAM Management

#### `POST /createCloudverseUsers`
Creates IAM users for all participants across configured AWS accounts.

**Process:**
1. Reads participant data from `participants.json`
2. Distributes users across multiple AWS accounts (15 users per account)
3. Generates secure passwords
4. Creates login profiles
5. Adds users to the "cloudverse" group
6. Exports credentials to CSV files

**Response:**
```json
{
  "users": [
    {
      "username": "cvuser123",
      "password": "SecurePass123!",
      "accountId": "123456789012"
    }
  ]
}
```

**Generated Files:**
- Individual CSV files in `credentials/` directory
- Updated `participants.json` with credentials

---

#### `POST /createCloudverseGroups`
Creates the "cloudverse" IAM group in all configured AWS accounts.

**Parameters:** None (uses hardcoded group name "cloudverse")

**Response:**
```json
{
  "result": "Group created successfully"
}
```

---

#### `POST /createCloudversePolicies`
Creates custom IAM policies required for the cloudverse environment.

**Policies Created:**
- `cloudverse-iam1`: Basic IAM permissions
- `cloudverse-iam2`: Extended IAM permissions
- `cloudverse-ec2`: EC2 management permissions
- `cloudverse-s3`: S3 access permissions
- `cloudverse-lambda`: Lambda function permissions

**Response:**
```json
{
  "result": {
    "policiesCreated": ["cloudverse-iam1", "cloudverse-iam2", ...]
  }
}
```

---

#### `POST /attachPolicyToGroup`
Attaches the "cloudverse-iam2" policy to the "cloudverse" group.

**Parameters:** 
- Policy Name: `cloudverse-iam2` (hardcoded)
- Group Name: `cloudverse` (hardcoded)

**Response:**
```json
{
  "result": "Policy attached successfully"
}
```

---

#### `POST /detachPolicyFromGroup`
Detaches the "cloudverse-iam2" policy from the "cloudverse" group.

**Response:**
```json
{
  "result": "Policy detached successfully"
}
```

---

#### `POST /editPolicy`
Modifies existing IAM policies (implementation depends on specific requirements).

**Response:**
```json
{
  "result": "Policy updated successfully"
}
```

---

#### `POST /deleteAllUsers`
**⚠️ DESTRUCTIVE OPERATION**

Deletes all IAM users from configured AWS accounts.

**Process:**
1. Lists all users in each account
2. Removes users from groups
3. Deletes login profiles
4. Deletes users

**Response:**
```json
{
  "result": "All users deleted successfully"
}
```

---

### EC2 Management

#### `POST /deleteAllInstances`
**⚠️ DESTRUCTIVE OPERATION**

Terminates all EC2 instances across configured AWS accounts.

**Process:**
1. Describes all instances in each account
2. Extracts instance IDs
3. Terminates instances in batches

**Response:**
```json
{
  "result": {
    "instancesTerminated": ["i-1234567890abcdef0", "i-0987654321fedcba0"],
    "accountsProcessed": 5
  }
}
```

---

### Lambda Management

#### `POST /deleteAllFunctions`
**⚠️ DESTRUCTIVE OPERATION**

Deletes all Lambda functions across configured AWS accounts.

**Process:**
1. Lists all functions in each account
2. Deletes functions individually

**Response:**
```json
{
  "result": {
    "functionsDeleted": ["function1", "function2"],
    "accountsProcessed": 5
  }
}
```

---

### S3 Management

#### `POST /deleteAllBuckets`
**⚠️ DESTRUCTIVE OPERATION**

Empties and deletes all S3 buckets across configured AWS accounts.

**Process:**
1. Lists all buckets in each account
2. Deletes all objects in each bucket
3. Deletes empty buckets

**Region:** `us-east-1` (hardcoded)

**Response:**
```json
{
  "result": {
    "bucketsDeleted": ["bucket1", "bucket2"],
    "objectsDeleted": 150,
    "accountsProcessed": 5
  }
}
```

---

### Utility Operations

#### `POST /addAccountIds`
Adds AWS account IDs to participant records.

**Response:**
```json
{
  "result": "Account IDs added successfully"
}
```

---

## Data Models

### Participant Model
```json
{
  "Email": "user@example.com",
  "Name": "User Name",
  "username": "cvuser123",
  "password": "SecurePass123!",
  "accountId": "123456789012"
}
```

### Root User Model
```javascript
{
  name: "account-name",
  accessKey: "AKIA...",
  secretKey: "secret...",
  id: "123456789012"
}
```

---

## Examples

### Creating Users with cURL

```bash
# Create users
curl -X POST http://localhost:5000/createCloudverseUsers \
  -H "Content-Type: application/json"

# Create groups
curl -X POST http://localhost:5000/createCloudverseGroups \
  -H "Content-Type: application/json"

# Attach policies
curl -X POST http://localhost:5000/attachPolicyToGroup \
  -H "Content-Type: application/json"
```

### JavaScript/Node.js Integration

```javascript
const axios = require('axios');

const apiClient = axios.create({
  baseURL: 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Create users
async function createUsers() {
  try {
    const response = await apiClient.post('/createCloudverseUsers');
    console.log('Users created:', response.data.users);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}

// Delete all resources (use with caution)
async function cleanupResources() {
  try {
    await apiClient.post('/deleteAllInstances');
    await apiClient.post('/deleteAllFunctions');
    await apiClient.post('/deleteAllBuckets');
    await apiClient.post('/deleteAllUsers');
    console.log('All resources cleaned up');
  } catch (error) {
    console.error('Cleanup error:', error.response.data);
  }
}
```

### Python Integration

```python
import requests

base_url = "http://localhost:5000"

def create_cloudverse_setup():
    """Complete cloudverse environment setup"""
    try:
        # Create users
        users_response = requests.post(f"{base_url}/createCloudverseUsers")
        print("Users created:", users_response.json())
        
        # Create groups
        groups_response = requests.post(f"{base_url}/createCloudverseGroups")
        print("Groups created:", groups_response.json())
        
        # Create policies
        policies_response = requests.post(f"{base_url}/createCloudversePolicies")
        print("Policies created:", policies_response.json())
        
        # Attach policies
        attach_response = requests.post(f"{base_url}/attachPolicyToGroup")
        print("Policies attached:", attach_response.json())
        
    except requests.exceptions.RequestException as e:
        print(f"Error: {e}")

def cleanup_all_resources():
    """Cleanup all AWS resources - USE WITH CAUTION"""
    endpoints = [
        "/deleteAllInstances",
        "/deleteAllFunctions", 
        "/deleteAllBuckets",
        "/deleteAllUsers"
    ]
    
    for endpoint in endpoints:
        try:
            response = requests.post(f"{base_url}{endpoint}")
            print(f"{endpoint}: {response.json()}")
        except requests.exceptions.RequestException as e:
            print(f"Error with {endpoint}: {e}")
```

---

## SDK Integration

### AWS SDK Configuration
The API uses AWS SDK v3 with the following clients:

```javascript
// IAM Client
const { IAMClient } = require("@aws-sdk/client-iam");

// EC2 Client  
const { EC2Client } = require("@aws-sdk/client-ec2");

// Lambda Client
const { LambdaClient } = require("@aws-sdk/client-lambda");

// S3 Client
const { S3Client } = require("@aws-sdk/client-s3");
```

### Custom Client Configuration
Each service uses region-specific configurations:
- **IAM, EC2, Lambda**: `ap-south-1`
- **S3**: `us-east-1`

---

## Security Best Practices

1. **Environment Variables**: Store sensitive data in `.env` files
2. **Credential Rotation**: Regularly rotate AWS access keys
3. **Least Privilege**: Use minimal required permissions
4. **Audit Logging**: Enable CloudTrail for all operations
5. **Testing**: Always test in development environments first

---

## Monitoring and Logging

### Console Logging
The API logs:
- Operation start/completion
- Error details
- Resource counts
- Account processing status

### Recommended Monitoring
- AWS CloudWatch for API calls
- Custom metrics for operation success/failure
- Alerting for failed operations

---

## Troubleshooting

### Common Issues

1. **Access Denied Errors**
   - Verify AWS credentials
   - Check IAM permissions
   - Ensure cross-account roles are configured

2. **Resource Not Found**
   - Confirm resources exist in the specified region
   - Check resource naming conventions

3. **Rate Limiting**
   - Implement exponential backoff
   - Consider batch operation sizing

4. **File Not Found**
   - Ensure `participants.json` exists
   - Verify file permissions

### Debug Mode
Enable detailed logging by setting:
```javascript
console.log("Debug info:", variableName);
```