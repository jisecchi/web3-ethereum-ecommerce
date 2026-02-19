// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @title EuroToken — Stablecoin pegged 1:1 to EUR
/// @notice 1 EURT = 1 EUR.  Decimals = 6 (cents precision).
/// @dev Only the owner (deployer) can mint new tokens.
contract EuroToken is ERC20 {
    address public owner;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event TokensMinted(address indexed to, uint256 amount);

    error OnlyOwner();
    error ZeroAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    constructor() ERC20("EuroToken", "EURT") {
        owner = msg.sender;
    }

    /// @notice Mint new tokens to `to`. Only callable by owner.
    function mint(address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    /// @notice EuroToken uses 6 decimals (like USDC / cents precision).
    function decimals() public pure override returns (uint8) {
        return 6;
    }

    /// @notice Transfer ownership to a new address.
    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }
}
