// Shared wallet and contract helper for every contract page.
// A page calls createDapp(abi), then wires its buttons with dapp.action().

function createDapp(abi) {
    const root = document.getElementById("dapp");
    const statusEl = document.getElementById("status");
    const address = root.dataset.contractAddress;
    const chainId = Number(root.dataset.chainId);
    const chainName = chainId === 11155111 ? "the Sepolia test network" : `chain ${chainId}`;
    const buttons = root.querySelectorAll("button");
    let web3;
    let contract;

    function setStatus(text) {
        statusEl.textContent = text;
    }

    function requireWeb3() {
        if (typeof Web3 === "undefined") {
            throw new Error("Web3 failed to load. Check your connection and reload the page.");
        }
    }

    // Checks everything a contract call depends on, in the order a newcomer
    // is likely to hit the problems: config, wallet, network, deployment.
    async function ready() {
        if (!address) {
            throw new Error("No contract address configured. Deploy the contract, paste its address into contracts.json, then reload this page.");
        }
        requireWeb3();
        if (!Web3.utils.isAddress(address)) {
            throw new Error(`"${address}" in contracts.json is not a valid contract address.`);
        }
        if (!window.ethereum) {
            throw new Error("No Ethereum wallet found. Install MetaMask and reload the page.");
        }
        web3 = web3 || new Web3(window.ethereum);
        // Checked on every call because the user can change network at any time.
        if (Number(await web3.eth.getChainId()) !== chainId) {
            try {
                await window.ethereum.request({
                    method: "wallet_switchEthereumChain",
                    params: [{ chainId: "0x" + chainId.toString(16) }],
                });
            } catch {
                throw new Error(`Switch your wallet to ${chainName} and try again.`);
            }
        }
        if (!contract) {
            if ((await web3.eth.getCode(address)) === "0x") {
                throw new Error(`There is no contract at the configured address on ${chainName}.`);
            }
            contract = new web3.eth.Contract(abi, address);
        }
        return contract;
    }

    // Read-only call: free, no wallet confirmation.
    async function call(method) {
        return (await ready()).methods[method]().call();
    }

    // State-changing call: the wallet asks the user to confirm and pay gas.
    async function send(method, ...args) {
        const target = await ready();
        const [account] = await web3.eth.requestAccounts();
        setStatus("Confirm the transaction in your wallet.");
        await target.methods[method](...args)
            .send({ from: account })
            .once("transactionHash", (hash) => {
                setStatus(`Transaction ${hash} sent. Waiting for confirmation…`);
            });
    }

    function action(buttonId, handler) {
        document.getElementById(buttonId).addEventListener("click", async () => {
            buttons.forEach((button) => { button.disabled = true; });
            setStatus("Working…");
            try {
                await handler();
            } catch (error) {
                setStatus(error.code === 4001 ? "Request cancelled in the wallet." : error.message);
            } finally {
                buttons.forEach((button) => { button.disabled = false; });
            }
        });
    }

    function addressFrom(inputId, label) {
        requireWeb3();
        const value = document.getElementById(inputId).value.trim();
        if (!Web3.utils.isAddress(value)) {
            throw new Error(`Enter a valid ${label} address (0x followed by 40 hex characters).`);
        }
        return value;
    }

    function amountFrom(inputId) {
        const value = document.getElementById(inputId).value.trim();
        if (!/^\d+$/.test(value)) {
            throw new Error("Enter the amount as a whole number.");
        }
        return value;
    }

    function show(elementId, value) {
        document.getElementById(elementId).textContent = value;
    }

    if (!address) {
        setStatus("No contract address configured yet. Deploy the contract and paste its address into contracts.json.");
    }

    return { action, call, send, setStatus, addressFrom, amountFrom, show };
}
