// Contract interfaces, matching the Solidity files in contracts/.
// If you change a contract's functions, update its entry here too.

const ABIS = {
    TransferMoney: [
        {
            type: "function", name: "transfer", stateMutability: "nonpayable", outputs: [],
            inputs: [
                { name: "_payer", type: "address" },
                { name: "_payee", type: "address" },
                { name: "_amount", type: "uint256" },
            ],
        },
        {
            type: "function", name: "transaction", stateMutability: "view", inputs: [],
            outputs: [
                { name: "", type: "address" },
                { name: "", type: "address" },
                { name: "", type: "uint256" },
            ],
        },
    ],

    StoreMoney: [
        {
            type: "function", name: "store", stateMutability: "nonpayable", outputs: [],
            inputs: [
                { name: "_depositor", type: "address" },
                { name: "_amount", type: "uint256" },
            ],
        },
        {
            type: "function", name: "transaction", stateMutability: "view", inputs: [],
            outputs: [
                { name: "", type: "address" },
                { name: "", type: "uint256" },
            ],
        },
    ],

    InvoiceTracker: [
        { type: "function", name: "payInvoice", stateMutability: "nonpayable", inputs: [], outputs: [] },
        { type: "function", name: "resetInvoice", stateMutability: "nonpayable", inputs: [], outputs: [] },
        {
            type: "function", name: "invoiceAmount", stateMutability: "view", inputs: [],
            outputs: [{ name: "", type: "uint256" }],
        },
        {
            type: "function", name: "isPaid", stateMutability: "view", inputs: [],
            outputs: [{ name: "", type: "bool" }],
        },
    ],

    SimpleVote: [
        { type: "function", name: "voteYes", stateMutability: "nonpayable", inputs: [], outputs: [] },
        { type: "function", name: "voteNo", stateMutability: "nonpayable", inputs: [], outputs: [] },
        {
            type: "function", name: "yes", stateMutability: "view", inputs: [],
            outputs: [{ name: "", type: "uint256" }],
        },
        {
            type: "function", name: "no", stateMutability: "view", inputs: [],
            outputs: [{ name: "", type: "uint256" }],
        },
        {
            // Returns (no votes, yes votes), in that order.
            type: "function", name: "result", stateMutability: "view", inputs: [],
            outputs: [
                { name: "", type: "uint256" },
                { name: "", type: "uint256" },
            ],
        },
    ],
};
