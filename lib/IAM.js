const {
    IAMClient,
    CreateUserCommand,
    AddUserToGroupCommand,
    CreateLoginProfileCommand,
    CreatePolicyCommand,
    CreateGroupCommand,
    ListPoliciesCommand,
    AttachGroupPolicyCommand,
    DetachGroupPolicyCommand,
    ListUsersCommand,
    DeleteUserCommand,
    RemoveUserFromGroupCommand,
    DeleteLoginProfileCommand,
} = require("@aws-sdk/client-iam");
const fs = require("fs");
const { generateUser } = require("./utils/user");
const { name } = require("body-parser");
require("dotenv").config();

const rootusers = [
    /* add root users in formt {
        name: "name",
        accessKey: "accessKey",
        secretKey: "secretKey",
        id: "id",
    }*/
];

const mainiamClient = new IAMClient({
    region: "ap-south-1",
    // run for each root user once
    credentials: {
        accessKeyId: "accessKeyId",
        secretAccessKey: "secretAccessKey",
    },
});

const createCloudverseUsers = async () => {
    try {
        const participants = JSON.parse(fs.readFileSync("participants.json"));
        const usersCreated = [];
        for (let i = 0; i < 7; i++) {
            let start = i * 15;
            let iamClient = new IAMClient({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: rootusers[i].accessKey,
                    secretAccessKey: rootusers[i].secretKey,
                },
            });
            for (let j = start; j < start + 15; j++) {
                if (j < 100) {
                    continue;
                }
                let { username, password } = generateUser({
                    email: participants[j].Email,
                    name: participants[j].Name,
                });

                console.log("Creating user:", username);
                const createUserCommand = new CreateUserCommand({
                    UserName: username,
                });

                const res = await iamClient.send(createUserCommand);
                console.log("Created user:", res.User);
                const loginProfileParams = {
                    UserName: username,
                    Password: password,
                    PasswordResetRequired: false,
                };
                const loginProfileCommand = new CreateLoginProfileCommand(
                    loginProfileParams
                );
                await iamClient.send(loginProfileCommand);

                const addToGroupCommand = new AddUserToGroupCommand({
                    GroupName: "cloudverse",
                    UserName: username,
                });
                await iamClient.send(addToGroupCommand);

                usersCreated.push({
                    name: participants[j].Name,
                    username: username,
                    password: password,
                    email: participants[j].Email,
                    accountId: rootusers[i].id,
                    rootUser: rootusers[i].name,
                });

                fs.writeFileSync("newdone.json", JSON.stringify(usersCreated));
                console.log("*-*-Created user:", username);
            }
        }

        fs.writeFileSync("newdone.json", JSON.stringify(usersCreated));
        return { success: true };
    } catch (err) {
        console.error(`Error creating users:`, err);
        // Log more details about the error
        console.error("Error name:", err.name);
        console.error("Error message:", err.message);
        console.error("Error stack:", err.stack);
        return { success: false, error: err.message, details: err };
    }
};

const createCloudverseGroup = async (group) => {
    try {
        const createGroupCommand = new CreateGroupCommand({
            GroupName: group,
        });
        const res = await mainiamClient.send(createGroupCommand);
        console.log("Created group:", res.Group);
    } catch (err) {
        console.error(`Error creating group ${group.name}:`, err);
        return { success: false, error: err.message, details: err };
    }
};

const createCloudversePolicies = async () => {
    try {
        const policies = [
            {
                name: "cloudverse-ec2",
                policy: {
                    Version: "2012-10-17",
                    Statement: [
                        {
                            Sid: "VisualEditor0",
                            Effect: "Allow",
                            Action: "ec2:*",
                            Resource: "*",
                        },
                    ],
                },
            },
            {
                name: "cloudverse-s33",
                policy: {
                    Version: "2012-10-17",
                    Statement: [
                        {
                            Effect: "Allow",
                            Action: "s3:*",
                            Resource: "*",
                        },
                    ],
                },
            },
            {
                name: "cloudverse-lambda",
                policy: {
                    Version: "2012-10-17",
                    Statement: [
                        {
                            Sid: "Statement1",
                            Effect: "Allow",
                            Action: ["apigateway:*", "lambda:*"],
                            Resource: "*",
                        },
                    ],
                },
            },
            {
                name: "cloudverse-iam2",
                policy: {
                    Version: "2012-10-17",
                    Statement: [
                        {
                            Effect: "Allow",
                            Action: "iam:*",
                            Resource: "*",
                        },
                    ],
                },
            },
        ];

        for (let user of rootusers) {
            const iamClient = new IAMClient({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: user.accessKey,
                    secretAccessKey: user.secretKey,
                },
            });
            for (const policy of policies) {
                const createPolicyCommand = new CreatePolicyCommand({
                    PolicyName: policy.name,
                    PolicyDocument: JSON.stringify(policy.policy),
                });
                const res = await iamClient.send(createPolicyCommand);
                console.log("Created policy:", res.Policy);
            }
        }

        return { success: true };
    } catch (err) {
        console.error(`Error creating policy ${policy.name}:`, err);
    }
};

const attachPolicyToGroup = async (policyName, groupName) => {
    try {
        console.log("Attaching policy to group:", policyName, groupName);
        const policies = [];
        for (const users of rootusers) {
            const iamClient = new IAMClient({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: users.accessKey,
                    secretAccessKey: users.secretKey,
                },
            });

            const command1 = new ListPoliciesCommand();
            const res = await iamClient.send(command1);

            const allPolicies = res.Policies;
            let currentPolicy = null;
            for (const policy of allPolicies) {
                if (policy.PolicyName === policyName) {
                    currentPolicy = policy;
                    break;
                }
            }
            policies.push(currentPolicy);
            const command = new AttachGroupPolicyCommand({
                GroupName: groupName,
                PolicyArn: currentPolicy.Arn,
            });

            await iamClient.send(command);
        }
        return policies;
    } catch (err) {
        console.error(
            `Error attaching policy ${policyName} to group ${groupName}:`,
            err
        );
    }
};

const dettachPolicyFromGroup = async (policyName, groupName) => {
    try {
        console.log("Dettaching policy from group:", policyName, groupName);
        const policies = [];
        for (const users of rootusers) {
            const iamClient = new IAMClient({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: users.accessKey,
                    secretAccessKey: users.secretKey,
                },
            });
            try {
                const command1 = new ListPoliciesCommand();
                const res = await iamClient.send(command1);

                const allPolicies = res.Policies;
                let currentPolicy = null;
                for (const policy of allPolicies) {
                    if (policy.PolicyName === policyName) {
                        currentPolicy = policy;
                        break;
                    }
                }
                policies.push(currentPolicy);
                const command = new DetachGroupPolicyCommand({
                    GroupName: groupName,
                    PolicyArn: currentPolicy.Arn,
                });

                await iamClient.send(command);
            } catch (err) {
                console.error("Error in dettaching policy from group:", err);
            }
        }
        return policies;
    } catch (err) {
        console.error(
            `Error dettaching policy ${policyName} from group ${groupName}:`,
            err
        );
    }
};

const editPolicy = async () => {
    try {
        const policyName = "cloudverse-iam2";
        const newPolicy = {
            Version: "2012-10-17",
            Statement: [
                {
                    Effect: "Allow",
                    Action: "IAM:*",
                    Resource: "*",
                },
            ],
        };
        for (let user of rootusers) {
            const iamClient = new IAMClient({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: user.accessKey,
                    secretAccessKey: user.secretKey,
                },
            });
            let command = new CreatePolicyCommand({
                PolicyName: policyName,
                PolicyDocument: JSON.stringify(newPolicy),
            });
            let res = await iamClient.send(command);
        }

        return { success: true };
    } catch (err) {
        console.error("Error in editPolicy:", err);
    }
};

const deleteAllUsers = async () => {
    try {
        // console.log(allUsers);
        for (let i = 0; i < 6; i++) {
            let iamClient = new IAMClient({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: rootusers[i].accessKey,
                    secretAccessKey: rootusers[i].secretKey,
                },
            });
            let users = new ListUsersCommand({});
            let res = await iamClient.send(users);
            let allUsers = res.Users;
            for (let user of allUsers) {
                try {
                    const command1 = new RemoveUserFromGroupCommand({
                        GroupName: "cloudverse",
                        UserName: user.UserName,
                    });
                    await iamClient.send(command1);

                    const command2 = new DeleteLoginProfileCommand({
                        UserName: user.UserName,
                    });
                    await iamClient.send(command2);

                    const command = new DeleteUserCommand({
                        UserName: user.UserName,
                    });
                    await iamClient.send(command);

                    console.log("Deleted user:", user.UserName);
                } catch (err) {
                    console.error("Error in deleting user:", err);
                }
            }
        }

        return { success: true };
    } catch (err) {
        console.error("Error in deleteAllUsers:", err);
    }
};
module.exports = {
    createCloudverseUsers,
    createCloudverseGroup,
    createCloudversePolicies,
    attachPolicyToGroup,
    dettachPolicyFromGroup,
    editPolicy,
    deleteAllUsers,
};
