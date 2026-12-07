// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// Tracks whether a single invoice has been paid.
/// The amount is set once, when the contract is deployed.
contract InvoiceTracker {
    uint256 public invoiceAmount;
    bool public isPaid;

    constructor(uint256 _invoiceAmount) {
        invoiceAmount = _invoiceAmount;
    }

    function payInvoice() external {
        isPaid = true;
    }

    function resetInvoice() external {
        isPaid = false;
    }
}
