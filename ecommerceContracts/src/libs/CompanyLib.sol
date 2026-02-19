// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title CompanyLib — Company registration & management
library CompanyLib {
    struct Company {
        uint256 companyId;
        string name;
        address companyAddress;
        string taxId;
        bool isActive;
    }

    struct CompanyStorage {
        uint256 nextCompanyId;
        mapping(uint256 => Company) companies;
        mapping(address => uint256) addressToCompanyId;
        uint256[] companyIds;
    }

    event CompanyRegistered(uint256 indexed companyId, string name, address companyAddress);
    event CompanyUpdated(uint256 indexed companyId);

    error CompanyAlreadyRegistered();
    error CompanyNotFound();
    error NotCompanyOwner();

    function registerCompany(
        CompanyStorage storage s,
        string memory name,
        string memory taxId
    ) internal returns (uint256) {
        if (s.addressToCompanyId[msg.sender] != 0) revert CompanyAlreadyRegistered();

        s.nextCompanyId++;
        uint256 id = s.nextCompanyId;

        s.companies[id] = Company({
            companyId: id,
            name: name,
            companyAddress: msg.sender,
            taxId: taxId,
            isActive: true
        });
        s.addressToCompanyId[msg.sender] = id;
        s.companyIds.push(id);

        emit CompanyRegistered(id, name, msg.sender);
        return id;
    }

    function getCompany(CompanyStorage storage s, uint256 companyId) internal view returns (Company memory) {
        Company memory c = s.companies[companyId];
        if (c.companyId == 0) revert CompanyNotFound();
        return c;
    }

    function getCompanyByAddress(CompanyStorage storage s, address addr) internal view returns (Company memory) {
        uint256 id = s.addressToCompanyId[addr];
        if (id == 0) revert CompanyNotFound();
        return s.companies[id];
    }

    function getAllCompanies(CompanyStorage storage s) internal view returns (Company[] memory) {
        Company[] memory result = new Company[](s.companyIds.length);
        for (uint256 i = 0; i < s.companyIds.length; i++) {
            result[i] = s.companies[s.companyIds[i]];
        }
        return result;
    }

    function requireCompanyOwner(CompanyStorage storage s, uint256 companyId) internal view {
        Company memory c = s.companies[companyId];
        if (c.companyId == 0) revert CompanyNotFound();
        if (c.companyAddress != msg.sender) revert NotCompanyOwner();
    }
}
