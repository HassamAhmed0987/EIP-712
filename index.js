
import "dotenv/config";

import {
    Wallet,
    TypedDataEncoder,
    verifyTypedData
} from "ethers";

// =====================================
// 1. WALLET CONFIGURATION
// =====================================

const PRIVATE_KEY = process.env.PRIVATE_KEY;

if (!PRIVATE_KEY) {
    throw new Error("PRIVATE_KEY missing in .env file");
}

const wallet = new Wallet(PRIVATE_KEY);

console.log("\n========== WALLET DETAILS ==========");

console.log("Wallet Address:", wallet.address);


// =====================================
// 2. EIP-712 DOMAIN
// =====================================

const domain = {
    name: "EIP712 Demo",
    version: "1",
    chainId: 11155111
};

console.log("\n========== EIP-712 DOMAIN ==========");

console.log("Domain:", domain);


// =====================================
// 3. STRUCTURED DATA TYPES
// =====================================

const types = {
    Person: [
        { name: "name", type: "string" },
        { name: "wallet", type: "address" }
    ],

    Mail: [
        { name: "from", type: "Person" },
        { name: "to", type: "Person" },
        { name: "amount", type: "uint256" },
        { name: "message", type: "string" }
    ]
};


// =====================================
// 4. STRUCTURED DATA
// =====================================

const value = {
    from: {
        name: "Hassam",
        wallet: wallet.address
    },

    to: {
        name: "Ali",
        wallet: "0x000000000000000000000000000000000000dEaD"
    },

    amount: 100,
    message: "Payment for web development services"
};

console.log("\n========== STRUCTURED DATA ==========");

console.log(JSON.stringify(value, null, 2));


// =====================================
// 5. EIP-712 MESSAGE HASHING
// =====================================

const domainSeparator = TypedDataEncoder.hashDomain(domain);

const structHash = TypedDataEncoder.hashStruct(
    "Mail",
    types,
    value
);

const typedDataHash = TypedDataEncoder.hash(
    domain,
    types,
    value
);

console.log("\n========== EIP-712 HASHING ==========");

console.log("Domain Separator:", domainSeparator);

console.log("Struct Hash:", structHash);

console.log("Final Typed Data Hash:", typedDataHash);


// =====================================
// 6. SIGN STRUCTURED DATA
// =====================================

const signature = await wallet.signTypedData(
    domain,
    types,
    value
);

console.log("\n========== SIGNATURE ==========");

console.log("Signature:", signature);


// =====================================
// 7. VERIFY SIGNATURE
// =====================================

const recoveredAddress = verifyTypedData(
    domain,
    types,
    value,
    signature
);

console.log("\n========== VERIFICATION ==========");

console.log("Original Address:", wallet.address);

console.log("Recovered Address:", recoveredAddress);


// =====================================
// 8. COMPARE ADDRESSES
// =====================================

const isValid =
    wallet.address.toLowerCase() ===
    recoveredAddress.toLowerCase();

console.log("\n========== RESULT ==========");

console.log("Signature Valid:", isValid);


// =====================================
// 9. TAMPER TEST
// =====================================

const modifiedValue = {
    ...value,

    amount: 500
};

const modifiedRecoveredAddress = verifyTypedData(
    domain,
    types,
    modifiedValue,
    signature
);

const modifiedIsValid =
    wallet.address.toLowerCase() ===
    modifiedRecoveredAddress.toLowerCase();

console.log("\n========== TAMPER TEST ==========");

console.log("Original Amount:", value.amount);

console.log("Modified Amount:", modifiedValue.amount);

console.log("Recovered Address:", modifiedRecoveredAddress);

console.log("Signature Valid:", modifiedIsValid);


// =====================================
// 10. INVALID SIGNATURE TEST
// =====================================

try {

    const invalidSignature = "0x1234";

    const invalidRecoveredAddress = verifyTypedData(
        domain,
        types,
        value,
        invalidSignature
    );

    console.log(
        "Invalid Signature Recovered:",
        invalidRecoveredAddress
    );

} catch (error) {

    console.log(
        "\nInvalid Signature Rejected:",
        error.message
    );

}
