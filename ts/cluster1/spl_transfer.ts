import { Commitment, Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, sendAndConfirmTransaction, SendTransactionError } from "@solana/web3.js"
import wallet from "../turbin3-wallet.json"
import { getOrCreateAssociatedTokenAccount, transfer } from "@solana/spl-token";

// We're going to import our keypair from the wallet file
const keypair = Keypair.fromSecretKey(new Uint8Array(wallet));

//Create a Solana devnet connection
const commitment: Commitment = "confirmed";
const connection = new Connection("https://api.devnet.solana.com", commitment);

import PAYER_ADDRESS from "../keypairs/payer_keypair_1.json";
import MINT_ADDRESS from "../keypairs/mint_keypair_1.json";
import TOKEN_RECEIVER_ADDRESS from '../keypairs/token_receiver_keypair_1.json';

import { bs58 } from "@coral-xyz/anchor/dist/cjs/utils/bytes";
import { error } from "console";

// Mint address
const mint = Keypair.fromSecretKey(new Uint8Array(MINT_ADDRESS));

console.log("Mint pubkey: ",mint.publicKey.toBase58());

const payer = Keypair.fromSecretKey(new Uint8Array(PAYER_ADDRESS));

// Recipient address
const receiver = new PublicKey("FdUzBqV6nCKgmeLm4XLRt2Sdj38iE5Uz6RaXofqYrhd");

(async () => {
    try {
        // Get the token account of the fromWallet address, and if it does not exist, create it
        const fromTokenAccount = await getOrCreateAssociatedTokenAccount(
            connection,
            payer,
            mint.publicKey,
            payer.publicKey
        );

        // Get the token account of the toWallet address, and if it does not exist, create it
        const toTokenAccount = await getOrCreateAssociatedTokenAccount(
            connection,
            payer,
            mint.publicKey,
            receiver
        );

        // Transfer the new token to the "toTokenAccount" we just created
        const txSignature = await transfer(
            connection,
            payer,
            fromTokenAccount.address,
            toTokenAccount.address,
            payer.publicKey,
            100000
        );

        
        console.log(
            `
            Token transfered
            from: ${fromTokenAccount.address}
            to: ${toTokenAccount.address}
            Check transaction:\nhttps://explorer.solana.com/tx/${txSignature}?cluster=devnet
            `
        );
    } catch(e) {
        if (e instanceof SendTransactionError){
            const transactionErrorDetails = await e.getLogs(connection);
            console.log(transactionErrorDetails);
        }
        console.error(`Oops, something went wrong: ${e}`)
    }
})();