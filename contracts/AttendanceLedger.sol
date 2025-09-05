// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * AttendanceLedger implements on-chain user registration and attendance tracking.
 * Roles:
 * - Owner (admin): can register students, manage faculty, and transfer ownership
 * - Faculty: can mark attendance (single and batch)
 * - Student: identified by a string studentId mapped to a wallet address
 */
contract AttendanceLedger {
    struct Record {
        string subject;
        uint256 timestamp;
        bool present;
        address faculty;
    }

    address public owner;

    // role mappings
    mapping(address => bool) public isFaculty;

    // studentId (e.g., "Hafsa001") -> wallet address
    mapping(string => address) public studentWallet;

    // studentId -> list of records
    mapping(string => Record[]) private studentRecords;

    // events
    event OwnerTransferred(address indexed previousOwner, address indexed newOwner);
    event FacultyUpdated(address indexed faculty, bool allowed);
    event StudentRegistered(string indexed studentId, address indexed wallet);
    event AttendanceMarked(
        string indexed studentId,
        string subject,
        bool present,
        address indexed faculty,
        uint256 timestamp
    );
    event AttendanceMarkedBatch(
        string[] studentIds,
        string subject,
        address indexed faculty,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyFaculty() {
        require(isFaculty[msg.sender], "Not faculty");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    // Admin actions
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "zero addr");
        address prev = owner;
        owner = newOwner;
        emit OwnerTransferred(prev, newOwner);
    }

    function setFaculty(address faculty, bool allowed) external onlyOwner {
        require(faculty != address(0), "zero addr");
        isFaculty[faculty] = allowed;
        emit FacultyUpdated(faculty, allowed);
    }

    function registerStudent(string calldata studentId, address wallet) external onlyOwner {
        require(bytes(studentId).length > 0, "empty id");
        require(wallet != address(0), "zero addr");
        studentWallet[studentId] = wallet;
        emit StudentRegistered(studentId, wallet);
    }

    // Faculty actions
    function markAttendance(
        string calldata studentId,
        string calldata subject,
        bool present
    ) external onlyFaculty {
        _appendRecord(studentId, subject, present, msg.sender);
        emit AttendanceMarked(studentId, subject, present, msg.sender, block.timestamp);
    }

    function markAttendanceBatch(
        string[] calldata studentIds,
        string calldata subject,
        bool[] calldata presentFlags
    ) external onlyFaculty {
        require(studentIds.length == presentFlags.length, "length mismatch");
        for (uint256 i = 0; i < studentIds.length; i++) {
            _appendRecord(studentIds[i], subject, presentFlags[i], msg.sender);
        }
        emit AttendanceMarkedBatch(studentIds, subject, msg.sender, block.timestamp);
    }

    function _appendRecord(
        string calldata studentId,
        string calldata subject,
        bool present,
        address faculty
    ) internal {
        require(bytes(studentId).length > 0, "empty id");
        require(bytes(subject).length > 0, "empty subject");
        // If student is not registered, we still allow recording to keep demo flexible.
        // To enforce strictness, uncomment the next require:
        // require(studentWallet[studentId] != address(0), "student not registered");

        studentRecords[studentId].push(
            Record({subject: subject, timestamp: block.timestamp, present: present, faculty: faculty})
        );
    }

    // Views
    function getStudentRecords(string calldata studentId)
        external
        view
        returns (Record[] memory)
    {
        return studentRecords[studentId];
    }

    function getStudentSummary(string calldata studentId)
        external
        view
        returns (uint256 presentCount, uint256 totalCount)
    {
        Record[] storage arr = studentRecords[studentId];
        totalCount = arr.length;
        for (uint256 i = 0; i < arr.length; i++) {
            if (arr[i].present) presentCount++;
        }
    }

    function getFacultyStatus(address faculty) external view returns (bool) {
        return isFaculty[faculty];
    }
}


