// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title LoRDApp - Decentralized Letter of Recommendation Smart Contract
 * @dev Manages student registrations, recommendation requests, authorized approvals,
 * and optional IPFS hash attachments for verified LoR documents.
 */
contract LoRDApp {
    // Enum representing the lifecycle status of a recommendation request
    enum RecommendationStatus {
        NotRequested,
        Requested,
        Approved,
        Rejected
    }

    // Struct storing complete student profile and recommendation records
    struct Student {
        uint256 id;
        string name;
        string course;
        string email;
        address studentAddress;
        RecommendationStatus status;
        string ipfsHash;
        uint256 createdAt;
        uint256 statusUpdatedAt;
    }

    // Contract Owner (Admin)
    address public owner;

    // Total registered students count (serves as studentId counter)
    uint256 public studentCount;

    // Mapping from studentId => Student struct
    mapping(uint256 => Student) private students;

    // Mapping to track authorized approvers (e.g., Professors / Department Heads)
    mapping(address => bool) public authorizedApprovers;

    // Events
    event StudentAdded(uint256 indexed studentId, string name, string course, address indexed studentAddress);
    event RecommendationRequested(uint256 indexed studentId, address indexed requestedBy, uint256 timestamp);
    event RecommendationApproved(uint256 indexed studentId, address indexed approvedBy, string ipfsHash, uint256 timestamp);
    event RecommendationRejected(uint256 indexed studentId, address indexed rejectedBy, uint256 timestamp);
    event ApproverStatusChanged(address indexed approver, bool isAuthorized);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "LoRDApp: Only owner can call this function");
        _;
    }

    modifier onlyAuthorizedApprover() {
        require(
            msg.sender == owner || authorizedApprovers[msg.sender],
            "LoRDApp: Caller is not authorized to approve recommendations"
        );
        _;
    }

    modifier studentExists(uint256 _studentId) {
        require(_studentId > 0 && _studentId <= studentCount, "LoRDApp: Student ID does not exist");
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedApprovers[msg.sender] = true;
        emit ApproverStatusChanged(msg.sender, true);
    }

    /**
     * @notice Registers a new student on-chain
     * @param _name Full name of the student
     * @param _course Academic course or program name
     * @param _email Official contact email
     * @return studentId Unique auto-incremented ID assigned to the student
     */
    function addStudent(
        string memory _name,
        string memory _course,
        string memory _email
    ) external returns (uint256) {
        require(bytes(_name).length > 0, "LoRDApp: Student name cannot be empty");
        require(bytes(_course).length > 0, "LoRDApp: Course name cannot be empty");
        require(bytes(_email).length > 0, "LoRDApp: Email cannot be empty");

        studentCount++;
        uint256 newStudentId = studentCount;

        students[newStudentId] = Student({
            id: newStudentId,
            name: _name,
            course: _course,
            email: _email,
            studentAddress: msg.sender,
            status: RecommendationStatus.NotRequested,
            ipfsHash: "",
            createdAt: block.timestamp,
            statusUpdatedAt: block.timestamp
        });

        emit StudentAdded(newStudentId, _name, _course, msg.sender);
        return newStudentId;
    }

    /**
     * @notice Allows a student or representative to request a recommendation
     * @param _studentId Unique ID of the student
     */
    function requestRecommendation(uint256 _studentId) external studentExists(_studentId) {
        Student storage student = students[_studentId];

        require(
            student.status != RecommendationStatus.Approved,
            "LoRDApp: Recommendation already approved"
        );

        student.status = RecommendationStatus.Requested;
        student.statusUpdatedAt = block.timestamp;

        emit RecommendationRequested(_studentId, msg.sender, block.timestamp);
    }

    /**
     * @notice Approves a pending recommendation request (Authorized Approvers only)
     * @param _studentId Unique ID of the student
     */
    function approveRecommendation(uint256 _studentId) external onlyAuthorizedApprover studentExists(_studentId) {
        Student storage student = students[_studentId];

        require(
            student.status == RecommendationStatus.Requested,
            "LoRDApp: Recommendation must be requested before approval"
        );

        student.status = RecommendationStatus.Approved;
        student.statusUpdatedAt = block.timestamp;

        emit RecommendationApproved(_studentId, msg.sender, student.ipfsHash, block.timestamp);
    }

    /**
     * @notice Approves a recommendation and attaches an IPFS document hash
     * @param _studentId Unique ID of the student
     * @param _ipfsHash Hash of the uploaded LoR document stored on IPFS
     */
    function approveRecommendationWithIPFS(
        uint256 _studentId,
        string memory _ipfsHash
    ) external onlyAuthorizedApprover studentExists(_studentId) {
        Student storage student = students[_studentId];

        require(
            student.status == RecommendationStatus.Requested,
            "LoRDApp: Recommendation must be requested before approval"
        );

        student.status = RecommendationStatus.Approved;
        student.ipfsHash = _ipfsHash;
        student.statusUpdatedAt = block.timestamp;

        emit RecommendationApproved(_studentId, msg.sender, _ipfsHash, block.timestamp);
    }

    /**
     * @notice Returns complete student details by ID
     * @param _studentId Unique ID of the student
     */
    function getStudent(uint256 _studentId)
        external
        view
        studentExists(_studentId)
        returns (
            uint256 id,
            string memory name,
            string memory course,
            string memory email,
            address studentAddress,
            RecommendationStatus status,
            string memory ipfsHash,
            uint256 createdAt,
            uint256 statusUpdatedAt
        )
    {
        Student memory s = students[_studentId];
        return (
            s.id,
            s.name,
            s.course,
            s.email,
            s.studentAddress,
            s.status,
            s.ipfsHash,
            s.createdAt,
            s.statusUpdatedAt
        );
    }

    /**
     * @notice Authorizes a new approver (e.g. Professor / Faculty Member)
     * @param _approver Wallet address of the approver
     */
    function authorizeApprover(address _approver) external onlyOwner {
        require(_approver != address(0), "LoRDApp: Invalid address");
        require(!authorizedApprovers[_approver], "LoRDApp: Address is already authorized");

        authorizedApprovers[_approver] = true;
        emit ApproverStatusChanged(_approver, true);
    }

    /**
     * @notice Deauthorizes an existing approver
     * @param _approver Wallet address of the approver
     */
    function deauthorizeApprover(address _approver) external onlyOwner {
        require(authorizedApprovers[_approver], "LoRDApp: Address is not an authorized approver");
        require(_approver != owner, "LoRDApp: Owner cannot deauthorize themselves");

        authorizedApprovers[_approver] = false;
        emit ApproverStatusChanged(_approver, false);
    }

    /**
     * @notice Helper to check if an address is an authorized approver
     * @param _user Address to check
     */
    function isApprover(address _user) external view returns (bool) {
        return authorizedApprovers[_user];
    }
}
