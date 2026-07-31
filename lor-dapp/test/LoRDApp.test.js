const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LoRDApp Smart Contract", function () {
  let LoRDApp;
  let lorDapp;
  let owner;
  let professor;
  let student1;
  let student2;
  let unauthorizedUser;

  beforeEach(async function () {
    [owner, professor, student1, student2, unauthorizedUser] = await ethers.getSigners();

    LoRDApp = await ethers.getContractFactory("LoRDApp");
    lorDapp = await LoRDApp.deploy();
    await lorDapp.waitForDeployment();
  });

  describe("Deployment & Initialization", function () {
    it("Should set the deployer as owner", async function () {
      expect(await lorDapp.owner()).to.equal(owner.address);
    });

    it("Should authorize owner as default approver", async function () {
      expect(await lorDapp.isApprover(owner.address)).to.be.true;
    });

    it("Should initialize studentCount to 0", async function () {
      expect(await lorDapp.studentCount()).to.equal(0);
    });
  });

  describe("Student Registration (addStudent)", function () {
    it("Should add a new student successfully and emit StudentAdded event", async function () {
      await expect(
        lorDapp.connect(student1).addStudent("Aarav Sharma", "Computer Science B.Tech", "aarav@university.edu")
      )
        .to.emit(lorDapp, "StudentAdded")
        .withArgs(1, "Aarav Sharma", "Computer Science B.Tech", student1.address);

      expect(await lorDapp.studentCount()).to.equal(1);

      const studentData = await lorDapp.getStudent(1);
      expect(studentData.id).to.equal(1);
      expect(studentData.name).to.equal("Aarav Sharma");
      expect(studentData.course).to.equal("Computer Science B.Tech");
      expect(studentData.email).to.equal("aarav@university.edu");
      expect(studentData.studentAddress).to.equal(student1.address);
      expect(studentData.status).to.equal(0); // RecommendationStatus.NotRequested
    });

    it("Should revert if name, course, or email is empty", async function () {
      await expect(
        lorDapp.addStudent("", "Computer Science", "test@test.com")
      ).to.be.revertedWith("LoRDApp: Student name cannot be empty");

      await expect(
        lorDapp.addStudent("John", "", "test@test.com")
      ).to.be.revertedWith("LoRDApp: Course name cannot be empty");

      await expect(
        lorDapp.addStudent("John", "Computer Science", "")
      ).to.be.revertedWith("LoRDApp: Email cannot be empty");
    });
  });

  describe("Recommendation Request (requestRecommendation)", function () {
    beforeEach(async function () {
      await lorDapp.connect(student1).addStudent("Aarav Sharma", "Computer Science B.Tech", "aarav@university.edu");
    });

    it("Should update recommendation status to Requested (1)", async function () {
      await expect(lorDapp.connect(student1).requestRecommendation(1))
        .to.emit(lorDapp, "RecommendationRequested")
        .withArgs(1, student1.address, (await ethers.provider.getBlock("latest")).timestamp + 1);

      const studentData = await lorDapp.getStudent(1);
      expect(studentData.status).to.equal(1); // RecommendationStatus.Requested
    });

    it("Should revert for non-existent student ID", async function () {
      await expect(lorDapp.requestRecommendation(999)).to.be.revertedWith("LoRDApp: Student ID does not exist");
    });
  });

  describe("Approver Management", function () {
    it("Should allow owner to authorize and deauthorize an approver", async function () {
      // Authorize
      await expect(lorDapp.connect(owner).authorizeApprover(professor.address))
        .to.emit(lorDapp, "ApproverStatusChanged")
        .withArgs(professor.address, true);

      expect(await lorDapp.isApprover(professor.address)).to.be.true;

      // Deauthorize
      await expect(lorDapp.connect(owner).deauthorizeApprover(professor.address))
        .to.emit(lorDapp, "ApproverStatusChanged")
        .withArgs(professor.address, false);

      expect(await lorDapp.isApprover(professor.address)).to.be.false;
    });

    it("Should revert if non-owner tries to authorize an approver", async function () {
      await expect(
        lorDapp.connect(unauthorizedUser).authorizeApprover(professor.address)
      ).to.be.revertedWith("LoRDApp: Only owner can call this function");
    });

    it("Should revert if owner tries to deauthorize self", async function () {
      await expect(
        lorDapp.connect(owner).deauthorizeApprover(owner.address)
      ).to.be.revertedWith("LoRDApp: Owner cannot deauthorize themselves");
    });
  });

  describe("Recommendation Approval (approveRecommendation)", function () {
    beforeEach(async function () {
      await lorDapp.connect(student1).addStudent("Aarav Sharma", "Computer Science B.Tech", "aarav@university.edu");
      await lorDapp.connect(owner).authorizeApprover(professor.address);
    });

    it("Should revert approval if status is NotRequested", async function () {
      await expect(
        lorDapp.connect(professor).approveRecommendation(1)
      ).to.be.revertedWith("LoRDApp: Recommendation must be requested before approval");
    });

    it("Should allow authorized approver to approve a requested recommendation", async function () {
      await lorDapp.connect(student1).requestRecommendation(1);

      await expect(lorDapp.connect(professor).approveRecommendation(1))
        .to.emit(lorDapp, "RecommendationApproved");

      const studentData = await lorDapp.getStudent(1);
      expect(studentData.status).to.equal(2); // RecommendationStatus.Approved
    });

    it("Should allow approval with IPFS document hash", async function () {
      await lorDapp.connect(student1).requestRecommendation(1);

      const sampleIpfsHash = "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco";

      await expect(lorDapp.connect(professor).approveRecommendationWithIPFS(1, sampleIpfsHash))
        .to.emit(lorDapp, "RecommendationApproved")
        .withArgs(1, professor.address, sampleIpfsHash, (await ethers.provider.getBlock("latest")).timestamp + 1);

      const studentData = await lorDapp.getStudent(1);
      expect(studentData.status).to.equal(2); // RecommendationStatus.Approved
      expect(studentData.ipfsHash).to.equal(sampleIpfsHash);
    });

    it("Should revert if unauthorized user attempts to approve", async function () {
      await lorDapp.connect(student1).requestRecommendation(1);

      await expect(
        lorDapp.connect(unauthorizedUser).approveRecommendation(1)
      ).to.be.revertedWith("LoRDApp: Caller is not authorized to approve recommendations");
    });
  });
});
