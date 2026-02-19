// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title CustomerLib — Customer tracking
library CustomerLib {
    struct Customer {
        address customerAddress;
        uint256 totalOrders;
        bool exists;
    }

    struct CustomerStorage {
        mapping(address => Customer) customers;
        address[] customerAddresses;
    }

    event CustomerRegistered(address indexed customerAddress);

    function ensureCustomer(CustomerStorage storage s, address addr) internal {
        if (!s.customers[addr].exists) {
            s.customers[addr] = Customer({
                customerAddress: addr,
                totalOrders: 0,
                exists: true
            });
            s.customerAddresses.push(addr);
            emit CustomerRegistered(addr);
        }
    }

    function incrementOrders(CustomerStorage storage s, address addr) internal {
        s.customers[addr].totalOrders++;
    }

    function getCustomer(CustomerStorage storage s, address addr) internal view returns (Customer memory) {
        return s.customers[addr];
    }

    function getAllCustomers(CustomerStorage storage s) internal view returns (Customer[] memory) {
        Customer[] memory result = new Customer[](s.customerAddresses.length);
        for (uint256 i = 0; i < s.customerAddresses.length; i++) {
            result[i] = s.customers[s.customerAddresses[i]];
        }
        return result;
    }
}
