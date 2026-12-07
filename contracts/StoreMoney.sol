// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// Records the most recent deposit (depositor, amount).
/// It only stores the data on chain; no ETH is moved.
contract StoreMoney {
    address private depositor;
    uint256 private amount;

    function store(address _depositor, uint256 _amount) external {
        depositor = _depositor;
        amount = _amount;
    }

    function transaction() external view returns (address, uint256) {
        return (depositor, amount);
    }
}
