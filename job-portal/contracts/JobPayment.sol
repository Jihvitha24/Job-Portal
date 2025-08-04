// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract JobPayment {
    address public admin;
    uint256 public feeAmount;
    uint256 public totalPayments;
    
    mapping(address => uint256) public userPayments;
    
    event PaymentReceived(address indexed user, uint256 amount, uint256 timestamp);
    
    constructor(uint256 _feeAmount) {
        admin = msg.sender;
        feeAmount = _feeAmount;
    }
    
    function payFee() external payable {
        require(msg.value == feeAmount, "Incorrect payment amount");
        userPayments[msg.sender] += msg.value;
        totalPayments += msg.value;
        emit PaymentReceived(msg.sender, msg.value, block.timestamp);
    }
    
    function withdraw() external {
        require(msg.sender == admin, "Only admin can withdraw");
        payable(admin).transfer(address(this).balance);
    }
    
    function setFeeAmount(uint256 _newFee) external {
        require(msg.sender == admin, "Only admin can set fee");
        feeAmount = _newFee;
    }
}