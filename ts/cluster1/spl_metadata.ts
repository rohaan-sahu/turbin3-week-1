import { Keypair, SendTransactionError } from "@solana/web3.js";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults"
import { 
    createMetadataAccountV3, 
    CreateMetadataAccountV3InstructionAccounts, 
    CreateMetadataAccountV3InstructionArgs,
    DataV2Args
} from "@metaplex-foundation/mpl-token-metadata";
import { createSignerFromKeypair, signerIdentity, publicKey } from "@metaplex-foundation/umi";
import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";

//import wallet from "../turbin3-wallet.json"
import PAYER_ADDRESS from "../keypairs/payer_keypair_1.json";
import MINT_ADDRESS from "../keypairs/mint_keypair_1.json";

const payer = Keypair.fromSecretKey(new Uint8Array(PAYER_ADDRESS));

// Define our Mint address
const mint = Keypair.fromSecretKey(new Uint8Array(MINT_ADDRESS));

// Create a UMI connection
const umi = createUmi('https://api.devnet.solana.com');
const keypair = umi.eddsa.createKeypairFromSecretKey(new Uint8Array(PAYER_ADDRESS));
const signer = createSignerFromKeypair(umi, keypair);
umi.use(signerIdentity(createSignerFromKeypair(umi, keypair)));

(async () => {
    try {
        // Start here
        let accounts: CreateMetadataAccountV3InstructionAccounts = {
            mint: publicKey(mint.publicKey),
            mintAuthority: signer
        }

        let data: DataV2Args = {
            name: "Digital Rug Maker",
            symbol: "DRM",
            uri: "https://github.com/rohaan-sahu/rohaan-sahu.github.io/blob/main/assets/token/Rug%20logo.PNG",
            sellerFeeBasisPoints: 500,                   // 5% of 10000
            creators: null,
            collection: null,
            uses: null
        }

        let args: CreateMetadataAccountV3InstructionArgs = {
            data,
            isMutable: true,
            collectionDetails: null
        }

        let tx = createMetadataAccountV3(
            umi,
            {
                ...accounts,
                ...args
            }
        )

        let result = await tx.sendAndConfirm(umi);
        let txSignature = bs58.encode((result.signature));

        console.log(txSignature);

        console.log(
            `
            NFT with Metadata is ready !!
            Check transaction:\nhttps://explorer.solana.com/tx/${txSignature}?cluster=devnet
            `
        );

    } catch(e) {
        console.error(`Oops, something went wrong: ${e}`);
    }
})();
