// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// Records the most recent transfer (payer, payee, amount).
/// It only stores the data on chain; no ETH is moved.
contract TransferMoney {
    address private payer;
    address private payee;
    uint256 private amount;

    function transfer(address _payer, address _payee, uint256 _amount) external {
        payer = _payer;
        payee = _payee;
        amount = _amount;
    }

    function transaction() external view returns (address, address, uint256) {
        return (payer, payee, amount);
    }
}
