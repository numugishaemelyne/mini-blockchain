const crypto = require("crypto");

function sha256(input) {
  return crypto.createHash("sha256").update(String(input)).digest("hex");
}

function computeMerkleRoot(transactions) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return sha256(JSON.stringify(transactions));
  }
  let layer = transactions.map((tx) => sha256(JSON.stringify(tx)));
  while (layer.length > 1) {
    const nextLayer = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i];
      const right = i + 1 < layer.length ? layer[i + 1] : left;
      nextLayer.push(sha256(left + right));
    }
    layer = nextLayer;
  }
  return layer[0];
}

class Block {
  constructor(index, data, previousHash = "") {
    this.index = index;
    this.timestamp = Date.now();
    this.data = data;
    this.merkleRoot = computeMerkleRoot(data);
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return sha256(
      this.index +
        this.previousHash +
        this.timestamp +
        JSON.stringify(this.data) +
        this.merkleRoot +
        this.nonce
    );
  }

  mineBlock(difficulty) {
    const target = "0".repeat(difficulty);
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

class Blockchain {
  constructor(difficulty = 3) {
    this.difficulty = difficulty;
    this.chain = [this.createGenesisBlock()];
  }

  createGenesisBlock() {
    const genesis = new Block(0, ["Genesis Block - Rwanda Agri-Coop Ledger"], "0");
    genesis.mineBlock(this.difficulty);
    return genesis;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(data) {
    const newBlock = new Block(
      this.chain.length,
      data,
      this.getLatestBlock().hash
    );
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.merkleRoot !== computeMerkleRoot(currentBlock.data)) {
        return false;
      }
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}

// 1. Build valid chain
const coopChain = new Blockchain(3);
coopChain.addBlock([
  { farmer: "Uwimana", crop: "Coffee", kg: 120 },
  { farmer: "Habimana", crop: "Coffee", kg: 85 },
]);
coopChain.addBlock([
  { farmer: "Mukamana", crop: "Tea", kg: 200 },
  { farmer: "Niyonzima", crop: "Tea", kg: 150 },
]);
coopChain.addBlock([
  { farmer: "Kamanzi", crop: "Maize", kg: 310 },
  { farmer: "Mutesi", crop: "Maize", kg: 275 },
]);

console.log(JSON.stringify(coopChain.chain, null, 2));
console.log("Is chain valid initially? ->", coopChain.isChainValid());

// 2. Tamper test on Block 2
coopChain.chain[2].data[0].kg = 900;
console.log("Is chain valid after tampering? ->", coopChain.isChainValid());

// 3. Proof of Work benchmark (Difficulty 3-5)
for (const diff of) {
  const testBlock = new Block(1, [{ farmer: "Test", kg: 100 }], "0000abc");
  const start = performance.now();
  testBlock.mineBlock(diff);
  const elapsedMs = (performance.now() - start).toFixed(2);
  console.log(`Difficulty ${diff} -> Nonce: ${testBlock.nonce} | Time: ${elapsedMs} ms | Hash: ${testBlock.hash}`);
}
