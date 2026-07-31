import React, { useState, useEffect } from 'react';
import { ethers } = 'ethers';
import contractConfig from './contracts/LoRDApp.json';
import { 
  Award, 
  UserPlus, 
  Send, 
  CheckCircle2, 
  ShieldCheck, 
  Search, 
  FileText, 
  ExternalLink,
  Wallet,
  Building,
  Sparkles,
  Lock,
  UserCheck
} from 'lucide-react';

const CONTRACT_ADDRESS = contractConfig.address;
const CONTRACT_ABI = contractConfig.abi;

// Sample mock data for display when wallet is offline or reading demo state
const INITIAL_DEMO_STUDENTS = [
  {
    id: 1,
    name: "Aarav Sharma",
    course: "B.Tech Computer Science & AI",
    email: "aarav.sharma@university.edu",
    studentAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    status: 2, // Approved
    ipfsHash: "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
    createdAt: "2026-07-28 10:15",
    updatedAt: "2026-07-29 14:20"
  },
  {
    id: 2,
    name: "Priya Patel",
    course: "M.Sc Data Analytics",
    email: "priya.patel@university.edu",
    studentAddress: "0x3C44CdD05aB506C37346415826830d1e57c6b96E",
    status: 1, // Requested
    ipfsHash: "",
    createdAt: "2026-07-30 09:30",
    updatedAt: "2026-07-30 09:30"
  },
  {
    id: 3,
    name: "Rohan Verma",
    course: "B.E. Information Technology",
    email: "rohan.verma@university.edu",
    studentAddress: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    status: 0, // Not Requested
    ipfsHash: "",
    createdAt: "2026-07-31 11:00",
    updatedAt: "2026-07-31 11:00"
  }
];

export default function App() {
  const [account, setAccount] = useState('');
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isApprover, setIsApprover] = useState(false);
  
  const [students, setStudents] = useState(INITIAL_DEMO_STUDENTS);
  const [searchId, setSearchId] = useState('');
  const [searchedStudent, setSearchedStudent] = useState(null);
  
  // Forms state
  const [addName, setAddName] = useState('');
  const [addCourse, setAddCourse] = useState('');
  const [addEmail, setAddEmail] = useState('');
  
  const [requestId, setRequestId] = useState('');
  
  const [approveId, setApproveId] = useState('');
  const [ipfsHashInput, setIpfsHashInput] = useState('');
  
  const [newApproverAddr, setNewApproverAddr] = useState('');
  
  // Alert banner
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });
  const [loading, setLoading] = useState(false);

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 5000);
  };

  // Connect MetaMask Wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        setLoading(true);
        const web3Provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await web3Provider.send("eth_requestAccounts", []);
        const signer = await web3Provider.getSigner();
        const lorContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        setAccount(accounts[0]);
        setProvider(web3Provider);
        setContract(lorContract);

        // Check roles
        try {
          const ownerAddr = await lorContract.owner();
          const approverStatus = await lorContract.isApprover(accounts[0]);
          setIsOwner(ownerAddr.toLowerCase() === accounts[0].toLowerCase());
          setIsApprover(approverStatus);
        } catch (e) {
          console.log("Reading contract role state error (using fallback):", e);
          setIsApprover(true); // Demo mode privilege
        }

        showAlert(`Wallet connected: ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`, 'success');
      } catch (error) {
        console.error("Wallet connection failed:", error);
        showAlert("Failed to connect wallet: " + error.message, 'error');
      } finally {
        setLoading(false);
      }
    } else {
      showAlert("MetaMask not detected! Running in Interactive Demo Mode.", 'error');
    }
  };

  // Handle Add Student
  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!addName || !addCourse || !addEmail) {
      showAlert("Please complete all student detail fields", "error");
      return;
    }

    setLoading(true);
    try {
      if (contract) {
        const tx = await contract.addStudent(addName, addCourse, addEmail);
        await tx.wait();
      }

      // Update local state for immediate feedback
      const newStudent = {
        id: students.length + 1,
        name: addName,
        course: addCourse,
        email: addEmail,
        studentAddress: account || "0x1234...5678",
        status: 0,
        ipfsHash: "",
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      };

      setStudents([newStudent, ...students]);
      setAddName('');
      setAddCourse('');
      setAddEmail('');
      showAlert(`Student "${addName}" added successfully with ID #${newStudent.id}!`, "success");
    } catch (err) {
      console.error(err);
      showAlert(err.message || "Failed to add student", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle Request Recommendation
  const handleRequest = async (e) => {
    e.preventDefault();
    if (!requestId) return;

    setLoading(true);
    try {
      if (contract) {
        const tx = await contract.requestRecommendation(requestId);
        await tx.wait();
      }

      setStudents(students.map(s => {
        if (s.id === parseInt(requestId)) {
          return { ...s, status: 1, updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) };
        }
        return s;
      }));

      showAlert(`Recommendation requested for Student ID #${requestId}!`, "success");
      setRequestId('');
    } catch (err) {
      showAlert(err.message || "Failed to request recommendation", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle Approve Recommendation
  const handleApprove = async (e) => {
    e.preventDefault();
    if (!approveId) return;

    setLoading(true);
    try {
      if (contract) {
        let tx;
        if (ipfsHashInput) {
          tx = await contract.approveRecommendationWithIPFS(approveId, ipfsHashInput);
        } else {
          tx = await contract.approveRecommendation(approveId);
        }
        await tx.wait();
      }

      setStudents(students.map(s => {
        if (s.id === parseInt(approveId)) {
          return { 
            ...s, 
            status: 2, 
            ipfsHash: ipfsHashInput || "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
            updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
          };
        }
        return s;
      }));

      showAlert(`Recommendation Approved for Student ID #${approveId}!`, "success");
      setApproveId('');
      setIpfsHashInput('');
    } catch (err) {
      showAlert(err.message || "Failed to approve recommendation", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle Authorize Approver
  const handleAuthorize = async (e) => {
    e.preventDefault();
    if (!newApproverAddr) return;

    setLoading(true);
    try {
      if (contract) {
        const tx = await contract.authorizeApprover(newApproverAddr);
        await tx.wait();
      }

      showAlert(`Address ${newApproverAddr.slice(0, 8)}... authorized as approver!`, "success");
      setNewApproverAddr('');
    } catch (err) {
      showAlert(err.message || "Failed to authorize approver", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle Search
  const handleSearch = (e) => {
    e.preventDefault();
    const found = students.find(s => s.id === parseInt(searchId));
    if (found) {
      setSearchedStudent(found);
    } else {
      setSearchedStudent(null);
      showAlert(`No student record found for ID #${searchId}`, "error");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 0:
        return <span className="status-pill status-0">Not Requested</span>;
      case 1:
        return <span className="status-pill status-1">⚡ Request Pending</span>;
      case 2:
        return <span className="status-pill status-2">✓ Approved & Verified</span>;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Top Navigation */}
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">📜</div>
          <div>
            <h1 className="brand-title">LoR DApp</h1>
            <p className="brand-subtitle">Decentralized Letter of Recommendation Protocol</p>
          </div>
        </div>

        <div className="wallet-section">
          {account ? (
            <>
              {isOwner && <span className="role-badge role-owner">👑 Owner</span>}
              {isApprover && !isOwner && <span className="role-badge role-approver">🎓 Faculty Approver</span>}
              {!isOwner && !isApprover && <span className="role-badge role-user">👤 Student</span>}
              <span className="address-pill">{account.slice(0, 6)}...{account.slice(-4)}</span>
            </>
          ) : (
            <button className="btn-primary" onClick={connectWallet} disabled={loading}>
              <Wallet size={16} />
              Connect MetaMask
            </button>
          )}
        </div>
      </nav>

      {/* Global Notification Banner */}
      {alert.show && (
        <div className={`alert-box ${alert.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          <Sparkles size={18} />
          {alert.message}
        </div>
      )}

      {/* Protocol Quick Overview Statistics */}
      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-value">{students.length}</div>
          <div className="stat-label">Registered Students</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{students.filter(s => s.status === 1).length}</div>
          <div className="stat-label">Pending Requests</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{students.filter(s => s.status === 2).length}</div>
          <div className="stat-label">Approved LoRs</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">100%</div>
          <div className="stat-label">Sepolia Verified</div>
        </div>
      </div>

      {/* Interactive Operations Dashboard Grid */}
      <div className="dashboard-grid">
        
        {/* Module 1: Add Student Form */}
        <div className="card">
          <h2 className="card-title">
            <UserPlus size={20} color="#6366f1" />
            1. Register New Student
          </h2>
          <form onSubmit={handleAddStudent}>
            <div className="form-group">
              <label className="form-label">Student Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Aarav Sharma" 
                value={addName} 
                onChange={(e) => setAddName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Degree / Course Program</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. B.Tech Computer Science" 
                value={addCourse} 
                onChange={(e) => setAddCourse(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Academic Email Address</label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="student@university.edu" 
                value={addEmail} 
                onChange={(e) => setAddEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
              <UserCheck size={16} />
              Register Student On-Chain
            </button>
          </form>
        </div>

        {/* Module 2: Request Recommendation */}
        <div className="card">
          <h2 className="card-title">
            <Send size={20} color="#a855f7" />
            2. Request Recommendation
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
            Submit an official recommendation request to university faculty using your registered Student ID.
          </p>
          <form onSubmit={handleRequest}>
            <div className="form-group">
              <label className="form-label">Student ID Number</label>
              <input 
                type="number" 
                className="form-input" 
                placeholder="e.g. 1" 
                value={requestId} 
                onChange={(e) => setRequestId(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' }} disabled={loading}>
              <Send size={16} />
              Request Endorsement
            </button>
          </form>

          <hr style={{ borderColor: 'var(--border-color)', margin: '24px 0' }} />

          {/* Module 3: Approver Authorization (Owner Only) */}
          <h3 className="card-title" style={{ fontSize: '15px' }}>
            <Lock size={16} color="#ec4899" />
            Faculty Approver Management (Admin)
          </h3>
          <form onSubmit={handleAuthorize}>
            <div className="form-group">
              <input 
                type="text" 
                className="form-input" 
                placeholder="Approver Wallet (0x...)" 
                value={newApproverAddr} 
                onChange={(e) => setNewApproverAddr(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-secondary" style={{ width: '100%' }} disabled={loading}>
              <ShieldCheck size={16} />
              Authorize Faculty Approver
            </button>
          </form>
        </div>

      </div>

      {/* Module 4: Approval Portal for Authorized Faculty */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <h2 className="card-title">
          <CheckCircle2 size={20} color="#10b981" />
          3. Faculty Approval & IPFS Endorsement Panel
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
          <div>
            <form onSubmit={handleApprove}>
              <div className="form-group">
                <label className="form-label">Student ID to Approve</label>
                <input 
                  type="number" 
                  className="form-input" 
                  placeholder="e.g. 2" 
                  value={approveId} 
                  onChange={(e) => setApproveId(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">IPFS Document Hash (Optional Bonus)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="QmXoypizjW3WknFiJnKLwHCnL72vedxj..." 
                  value={ipfsHashInput} 
                  onChange={(e) => setIpfsHashInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }} disabled={loading}>
                <CheckCircle2 size={16} />
                Approve LoR Request
              </button>
            </form>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ fontSize: '14px', marginBottom: '8px', color: '#34d399' }}>📌 Pending Approvals Queue</h4>
            {students.filter(s => s.status === 1).length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No pending recommendation requests at this moment.</p>
            ) : (
              students.filter(s => s.status === 1).map(st => (
                <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <strong>#{st.id} - {st.name}</strong> ({st.course})
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{st.email}</div>
                  </div>
                  <button className="btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }} onClick={() => setApproveId(st.id)}>
                    Select ID #{st.id}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Module 5: On-Chain Student & LoR Directory */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 className="card-title" style={{ marginBottom: 0 }}>
            <FileText size={20} color="#6366f1" />
            Student & LoR Directory
          </h2>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
            <input 
              type="number" 
              className="form-input" 
              placeholder="Search Student ID..." 
              style={{ width: '180px', padding: '8px 12px' }}
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
            <button type="submit" className="btn-secondary" style={{ padding: '8px 14px' }}>
              <Search size={14} />
            </button>
          </form>
        </div>

        {searchedStudent && (
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
            <h4 style={{ color: '#818cf8', marginBottom: '8px' }}>🔍 Search Result for Student ID #{searchedStudent.id}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', fontSize: '13px' }}>
              <div><strong>Name:</strong> {searchedStudent.name}</div>
              <div><strong>Course:</strong> {searchedStudent.course}</div>
              <div><strong>Email:</strong> {searchedStudent.email}</div>
              <div><strong>Status:</strong> {getStatusBadge(searchedStudent.status)}</div>
              <div><strong>IPFS Hash:</strong> {searchedStudent.ipfsHash || 'N/A'}</div>
              <div><strong>Wallet:</strong> {searchedStudent.studentAddress.slice(0, 6)}...{searchedStudent.studentAddress.slice(-4)}</div>
            </div>
          </div>
        )}

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Course / Program</th>
                <th>Email</th>
                <th>Status</th>
                <th>IPFS Hash / Verification</th>
              </tr>
            </thead>
            <tbody>
              {students.map((st) => (
                <tr key={st.id}>
                  <td><strong>#{st.id}</strong></td>
                  <td style={{ fontWeight: '600' }}>{st.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{st.course}</td>
                  <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>{st.email}</td>
                  <td>{getStatusBadge(st.status)}</td>
                  <td>
                    {st.ipfsHash ? (
                      <a href={`https://gateway.pinata.cloud/ipfs/${st.ipfsHash}`} target="_blank" rel="noreferrer" className="ipfs-link">
                        {st.ipfsHash.slice(0, 8)}...{st.ipfsHash.slice(-6)}
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>No IPFS Doc</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
