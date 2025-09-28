const express = require("express");
const bodyParser = require("body-parser");
const { generateUsers, addAccountIds } = require("./lib/utils/user");
const {
    createCloudverseUsers,
    createCloudverseGroup,
    createCloudversePolicies,
    attachPolicyToGroup,
    dettachPolicyFromGroup,
    editPolicy,
    deleteAllUsers
} = require("./lib/IAM");
const { deleteAllInstances } = require("./lib/ec2");
const { deleteAllFunctions } = require("./lib/lambda");
const { deleteAllBuckets } = require("./lib/s3");

const app = express();
app.use(bodyParser.json());

app.get("/", (req, res) => {
    res.send("Hello World");
});

app.post("/createCloudverseUsers", async (req, res) => {
    try {
        const users = await createCloudverseUsers();
        res.json({ users });
    } catch (err) {
        console.error("Error in createCloudverseUsers:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/createCloudverseGroups", async (req, res) => {
    try {
        const result = await createCloudverseGroup("cloudverse");
        res.json({ result });
    } catch (err) {
        console.error("Error in createCloudverseGroups:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/createCloudversePolicies", async (req, res) => {
    try {
        const result = await createCloudversePolicies();
        res.json({ result });
    } catch (err) {
        console.error("Error in createCloudversePolicies:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/addAccountIds", async (req, res) => {
    try {
        const start = 0;
        const result = addAccountIds();
        res.json({ result });
    } catch (err) {
        console.error("Error in addAccountIds:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/attachPolicyToGroup", async (req, res) => {
    try {
        const result = await attachPolicyToGroup(
            "cloudverse-iam2",
            "cloudverse"
        );
        res.json({ result });
    } catch (err) {
        console.error("Error in attachPolicyToGroup:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/detachPolicyFromGroup", async (req, res) => {
    try {
        const result = await dettachPolicyFromGroup(
            "cloudverse-iam2",
            "cloudverse"
        );
        res.json({ result });
    } catch (err) {
        console.error("Error in dettachPolicyFromGroup:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/deleteAllInstances", async (req, res) => {
    try {
        const result = await deleteAllInstances();
        res.json({ result });
    } catch (err) {
        console.error("Error in deleteAllInstances:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/deleteAllFunctions", async (req, res) => {
    try {
        const result = await deleteAllFunctions();
        res.json({ result });
    } catch (err) {
        console.error("Error in deleteAllFunctions:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/editPolicy", async (req, res) => {
    try {
        const result = await editPolicy();
        res.json({ result });
    } catch (err) {
        console.error("Error in editPolicy:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});

app.post("/deleteAllUsers", async (req, res) => {
    try {
        const result = await deleteAllUsers();
        res.json({ result });
    } catch (err) {
        console.error("Error in deleteAllUsers:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});


app.post("/deleteAllBuckets", async (req, res) => {
    try {
        const result = await deleteAllBuckets();
        res.json({ result });
    } catch (err) {
        console.error("Error in deleteAllBuckets:", err);
        res.status(500).json({
            error: "Internal Server Error",
            details: err.message,
        });
    }
});
const start = async () => {
    app.listen(5000, () => {
        console.log("Server is running on port 5000");
    });
};

start();
