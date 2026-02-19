// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/EuroToken.sol";

contract EuroTokenTest is Test {
    EuroToken public token;
    address public owner;
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");

    function setUp() public {
        owner = address(this);
        token = new EuroToken();
    }

    // ──────────── Deploy ────────────

    function test_Deploy_SetsOwner() public view {
        assertEq(token.owner(), owner);
    }

    function test_Deploy_NameAndSymbol() public view {
        assertEq(token.name(), "EuroToken");
        assertEq(token.symbol(), "EURT");
    }

    function test_Deploy_Decimals() public view {
        assertEq(token.decimals(), 6);
    }

    function test_Deploy_ZeroSupply() public view {
        assertEq(token.totalSupply(), 0);
    }

    // ──────────── Mint ────────────

    function test_Mint_ByOwner() public {
        token.mint(alice, 1_000_000e6);
        assertEq(token.balanceOf(alice), 1_000_000e6);
        assertEq(token.totalSupply(), 1_000_000e6);
    }

    function test_Mint_EmitsEvent() public {
        vm.expectEmit(true, false, false, true);
        emit EuroToken.TokensMinted(alice, 500e6);
        token.mint(alice, 500e6);
    }

    function test_Mint_RevertIfNotOwner() public {
        vm.prank(alice);
        vm.expectRevert(EuroToken.OnlyOwner.selector);
        token.mint(alice, 100e6);
    }

    function test_Mint_RevertIfZeroAddress() public {
        vm.expectRevert(EuroToken.ZeroAddress.selector);
        token.mint(address(0), 100e6);
    }

    // ──────────── Transfers ────────────

    function test_Transfer_BetweenAccounts() public {
        token.mint(alice, 1_000e6);

        vm.prank(alice);
        token.transfer(bob, 400e6);

        assertEq(token.balanceOf(alice), 600e6);
        assertEq(token.balanceOf(bob), 400e6);
    }

    function test_Approve_AndTransferFrom() public {
        token.mint(alice, 1_000e6);

        vm.prank(alice);
        token.approve(bob, 300e6);

        vm.prank(bob);
        token.transferFrom(alice, bob, 300e6);

        assertEq(token.balanceOf(alice), 700e6);
        assertEq(token.balanceOf(bob), 300e6);
    }

    // ──────────── Ownership ────────────

    function test_TransferOwnership() public {
        token.transferOwnership(alice);
        assertEq(token.owner(), alice);

        // New owner can mint
        vm.prank(alice);
        token.mint(bob, 50e6);
        assertEq(token.balanceOf(bob), 50e6);
    }

    function test_TransferOwnership_RevertIfNotOwner() public {
        vm.prank(alice);
        vm.expectRevert(EuroToken.OnlyOwner.selector);
        token.transferOwnership(alice);
    }

    function test_TransferOwnership_RevertIfZeroAddress() public {
        vm.expectRevert(EuroToken.ZeroAddress.selector);
        token.transferOwnership(address(0));
    }
}
