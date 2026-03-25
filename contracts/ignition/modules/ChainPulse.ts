import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const ChainPulseModule = buildModule("ChainPulseModule", (m) => {
  const chainPulse = m.contract("ChainPulse");
  return { chainPulse };
});

export default ChainPulseModule;
