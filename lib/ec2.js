const {
    DescribeInstancesCommand,
    TerminateInstancesCommand,
    EC2Client,
} = require("@aws-sdk/client-ec2");

const rootusers = [
    /* add root users in formt {
        name: "name",
        accessKey: "accessKey",
        secretKey: "secretKey",
        id: "id",
    }*/
];

const deleteAllInstances = async () => {
    try {
        for (let user of rootusers) {
            const ec2Client = new EC2Client({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: user.accessKey,
                    secretAccessKey: user.secretKey,
                },
            });
            const instances = await ec2Client.send(
                new DescribeInstancesCommand({})
            );
            const instanceIds = instances.Reservations.map((reservation) =>
                reservation.Instances.map((instance) => instance.InstanceId)
            ).flat();
            if (instanceIds.length > 0) {
                console.log(
                    "User",
                    user.accessKey,
                    "has instances:",
                    instanceIds
                );
                console.log("Terminating instances:", instanceIds);
                await ec2Client.send(
                    new TerminateInstancesCommand({ InstanceIds: instanceIds })
                );
            }
        }
    } catch (err) {
        console.error("Error in deleteAllInstances:", err);
    }
};

module.exports = {
    deleteAllInstances,
};
