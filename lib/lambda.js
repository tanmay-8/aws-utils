const {
    GetAccountSettingsCommand,
    DeleteFunctionCommand,
    GetFunctionCommand,
    ListFunctionsCommand,
    LambdaClient
} = require("@aws-sdk/client-lambda");

const rootusers = [
    /* add root users in formt {
        name: "name",
        accessKey: "accessKey",
        secretKey: "secretKey",
        id: "id",
    }*/
];


const deleteAllFunctions = async () => {
    try {
        for (let user of rootusers) {
            const lambdaClient = new LambdaClient({
                region: "ap-south-1",
                credentials: {
                    accessKeyId: user.accessKey,
                    secretAccessKey: user.secretKey,
                },
            });
            const functions = await lambdaClient.send(new ListFunctionsCommand({}));
            const functionNames = functions.Functions.map((func) => func.FunctionName);
            for (let functionName of functionNames) {
                console.log("Deleting function:", functionName);
                await lambdaClient.send(new DeleteFunctionCommand({ FunctionName: functionName }));
            }
        }
    } catch (err) {
        console.error("Error in deleteAllFunctions:", err);
    }
};

module.exports = {
    deleteAllFunctions,
};