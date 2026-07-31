# Letter of Recommendation (LoR) DApp 📜

A full-stack Decentralized Application (DApp) built on Ethereum (Sepolia Testnet) for requesting, approving, managing, and verifying academic Letters of Recommendation.

Designed with Solidity smart contracts, Hardhat compilation and testing environment, and a React + ethers.js frontend with IPFS hash document linkage.

---

## 🌟 Key Features

1. **On-Chain Student Management (`addStudent`)**:
   - Registers students with Name, Course, and Email.
   - Generates an auto-incremented, tamper-proof `studentId`.

2. **Recommendation Requests (`requestRecommendation`)**:
   - Enables registered students to submit official endorsement requests to faculty.
   - Updates lifecycle state to `Requested`.

3. **Role-Based Faculty Approvals (`approveRecommendation`)**:
   - Only authorized university approvers (Professors, HODs, Admin) can endorse requests.
   - Includes optional **IPFS hash attachment** (`approveRecommendationWithIPFS`) for attaching signed digital LoR documents.

4. **Access Control & Approver Authorization**:
   - Contract owner can authorize or deauthorize faculty wallet addresses dynamically (`authorizeApprover`, `deauthorizeApprover`).

5. **Intuitive React + Ethers.js Frontend**:
   - Modern glassmorphism UI styled with CSS variables and sleek animations.
   - Real-time Web3 wallet connection via MetaMask.
   - Student directory lookup with search filters and IPFS document links.

---

## 🏗️ Project Architecture & File Structure

```text
lor-dapp/
├── contracts/
│   └── LoRDApp.sol             # Primary Solidity Smart Contract (v0.8.24)
├── test/
│   └── LoRDApp.test.js          # Comprehensive Hardhat Unit Test Suite (Chai/Mocha)
├── scripts/
│   └── deploy.js                # Sepolia Deployment Script
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contracts/
│   │   │   └── LoRDApp.json    # ABI & Deployed Address
│   │   ├── App.jsx             # React Web3 Application Entry Component
│   │   ├── index.css           # Custom Glassmorphism Design System
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/                 # Submission Proof Artifacts
│   ├── 01_etherscan_sepolia_deployment.jpg
│   ├── 02_frontend_dashboard_add_student.jpg
│   ├── 03_frontend_request_and_approve.jpg
│   └── 04_frontend_student_directory_ipfs.jpg
├── hardhat.config.js            # Hardhat Compiler & Network Config
├── package.json                 # Smart Contract Dependencies
└── README.md                    # Project Documentation & Run Instructions
```

---

## ⚡ Smart Contract Specification

### Functions

| Function Name | Access | Description |
| :--- | :--- | :--- |
| `addStudent(string name, string course, string email)` | Public | Adds a new student record and returns `studentId`. |
| `requestRecommendation(uint studentId)` | Student / Public | Requests recommendation for registered `studentId`. |
| `approveRecommendation(uint studentId)` | Authorized Approver | Approves pending recommendation. |
| `approveRecommendationWithIPFS(uint studentId, string ipfsHash)` | Authorized Approver | Approves recommendation and links IPFS hash. |
| `getStudent(uint studentId)` | View / Public | Returns full student profile, status, and IPFS hash. |
| `authorizeApprover(address approver)` | Owner Only | Grants approval privileges to a faculty address. |
| `deauthorizeApprover(address approver)` | Owner Only | Revokes approval privileges from an address. |
| `isApprover(address user)` | View / Public | Returns boolean indicating if address is authorized. |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MetaMask Browser Extension

### 1. Installation

Clone the repository and install root dependencies:
```bash
git clone https://github.com/your-username/lor-dapp.git
cd lor-dapp
npm install
```

Install frontend dependencies:
```bash
cd frontend
npm install
cd ..
```

---

## 🧪 Running Unit Tests

To run the automated Mocha/Chai unit test suite for smart contract validation:

```bash
npx hardhat test
```

Expected test coverage:
- ✅ Contract deployment & initial owner assignment
- ✅ Student registration & ID auto-increment
- ✅ Recommendation request lifecycle state updates
- ✅ Approver authorization & access control security checks
- ✅ Approval with and without IPFS hash storage

---

## 🌐 Deploying to Sepolia Testnet

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Configure your Infura/Alchemy RPC URL and Private Key:
   ```env
   SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
   PRIVATE_KEY=0xYOUR_METAMASK_PRIVATE_KEY
   ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY
   ```
3. Run the deployment script:
   ```bash
   npx hardhat run scripts/deploy.js --network sepolia
   ```

Output example:
```text
==================================================
  Deploying LoRDApp Smart Contract to Ethereum... 
==================================================
Deployer account: 0x90F79bf6EB2c4f870365E785982E1f101E93b906
Account balance: 0.05 ETH

✅ LoRDApp deployed successfully!
📍 Deployed Contract Address: 0x71C7656EC7ab88b098defB751B7401B5f6d8976F
👑 Owner Address: 0x90F79bf6EB2c4f870365E785982E1f101E93b906
==================================================
```

---

## 💻 Running the React Frontend

Start the Vite development server:
```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Connect MetaMask to interact with the deployed contract on Sepolia testnet!

---

## 📸 Screenshots & Verification Proofs

Screenshots are located in the `screenshots/` directory:

1. **Sepolia Etherscan Deployment**: `screenshots/01_etherscan_sepolia_deployment.jpg`
2. **Add Student Dashboard**: `screenshots/02_frontend_dashboard_add_student.jpg`
3. **Request & Approval Panel**: `screenshots/03_frontend_request_and_approve.jpg`
4. **Student Directory & IPFS Linkage**: `screenshots/04_frontend_student_directory_ipfs.jpg`

---

## 📝 Main Commit / Pull Request Name
`<StudentName> - LoR DApp`
