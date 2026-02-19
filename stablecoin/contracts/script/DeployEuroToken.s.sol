// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/EuroToken.sol";

contract DeployEuroToken is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        vm.startBroadcast(deployerPrivateKey);

        EuroToken token = new EuroToken();

        // Mint 1,000,000 EURT to the deployer
        token.mint(deployer, 1_000_000e6);

        vm.stopBroadcast();

        console.log("EuroToken deployed at:", address(token));
        console.log("Deployer balance:", token.balanceOf(deployer));
    }
}
