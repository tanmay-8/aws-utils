const fs = require("fs");

const generatePassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "!@#$%^&*()_+";
    let password = "";

    let upperSelcted = "";
    let lowerSelected = "";
    let numberSelected = numbers.charAt(Math.floor(Math.random() * 10));
    let specialSelected = special.charAt(Math.floor(Math.random() * special.length));

    for (let i = 0; i < 4; i++) {
        const index = Math.floor(Math.random() * 26);
        upperSelcted += uppercase.charAt(index);
    }

    for (let i = 0; i < 2; i++) {
        const index = Math.floor(Math.random() * 26);
        lowerSelected += lowercase.charAt(index);
    }

    password = upperSelcted + lowerSelected + numberSelected + specialSelected;

    let shuffled = password
        .split("")
        .sort(() => 0.5 - Math.random())
        .join("");

    return shuffled;
};

const generateUsers = (count, start) => {
    const participants = JSON.parse(fs.readFileSync("participants.json"));
    const users = [];
    for (
        let i = 0;
        i < Math.min(count, participants.participants.length - start);
        i++
    ) {
        let username =
            "cv" + participants.participants[start + i].Email.split("@")[0];
        let password = generatePassword();

        participants.participants[start + i].password = password;
        participants.participants[start + i].username = username;
        users.push({
            username: username,
            password: password,
            email: participants.participants[start + i].Email,
            name: participants.participants[start + i].Name,
        });
    }

    fs.writeFileSync("usersnow.json", JSON.stringify(users));

    return users;
};

const generateUser = ({ email, name }) => {
    let username = "cv" + email.split("@")[0];
    let password = generatePassword();

    return {
        username: username,
        password: password,
    };
};

const addAccountIds = () => {
    const ids = [
        // add your account ids in format {name : "name", id: "id"}
    ];

    const users = JSON.parse(fs.readFileSync("users.json"));
    console.log(users.users);
    const newUsers = [];
    for (let i = 0; i < 6; i++) {
        let start = i * 15;
        let count = 15;

        for (
            let j = start;
            j < Math.min(start + count, users.users.length);
            j++
        ) {
            let newuser = {
                accountId: ids[i].id,
                username: users.users[j].username,
                password: users.users[j].password,
                email: users.users[j].email,
                name: users.users[j].name,
            };

            newUsers.push(newuser);
        }
    }

    fs.writeFileSync("usersaccountids.json", JSON.stringify(newUsers));
};

module.exports = {
    generateUsers,
    addAccountIds,
    generateUser,
};
