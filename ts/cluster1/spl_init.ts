import  {
    Connection,
    clusterApiUrl,
    Keypair,
    SystemProgram,
    sendAndConfirmTransaction,
    Transaction,
    SendTransactionError
} from "@solana/web3.js";

import {
    createInitializeMint2Instruction,
    createInitializeAccount3Instruction,
    getAssociatedTokenAddress,
    createAssociatedTokenAccountIdempotentInstruction,
    getMinimumBalanceForRentExemptMint,
    TOKEN_PROGRAM_ID,
    getMinimumBalanceForRentExemptAccount,
    MINT_SIZE,
    ACCOUNT_SIZE,
} from "@solana/spl-token";

const connection = new Connection(clusterApiUrl('devnet'),'confirmed');

import PAYER_ADDRESS from '../keypairs/payer_keypair_1.json';
import MINT_ADDRESS from '../keypairs/mint_keypair_1.json';
import TOKEN_RECEIVER_ADDRESS from '../keypairs/token_receiver_keypair_1.json';
import { Key } from "readline";
import { token } from "@coral-xyz/anchor/dist/cjs/utils";
import { keypairIdentity } from "@metaplex-foundation/umi";

const payer = Keypair.fromSecretKey(new Uint8Array(PAYER_ADDRESS));
const mint = Keypair.fromSecretKey(new Uint8Array(MINT_ADDRESS));
const receiver = Keypair.fromSecretKey(new Uint8Array(TOKEN_RECEIVER_ADDRESS));

console.log(payer.publicKey);
console.log(mint.publicKey);
console.log(receiver.publicKey);

(async () => {
    try {
        // Start here
        // Get details about booking
        const mintRent = await getMinimumBalanceForRentExemptMint(connection);
        const tokenRent = await getMinimumBalanceForRentExemptAccount(connection);

        // Mint - Mint Account
        // Book the space for Mint account on chain, using System program
        const bookMintAccountInstruction = SystemProgram.createAccount({
            fromPubkey: payer.publicKey,
            newAccountPubkey: mint.publicKey,
            space: MINT_SIZE,
            lamports: mintRent,
            programId: TOKEN_PROGRAM_ID
        });

        // Transfer the ownership of the Account to SPL token program
        const initializeMintInstruction = createInitializeMint2Instruction(
            mint.publicKey,
            4,
            payer.publicKey,
            null,
            TOKEN_PROGRAM_ID
        );

        // Token - Token holding account
        // Book space for the to-be Token account
        const bookTokenAccountInstruction = SystemProgram.createAccount({
            fromPubkey: payer.publicKey,
            newAccountPubkey: receiver.publicKey,
            space: ACCOUNT_SIZE,
            lamports: tokenRent,
            programId: TOKEN_PROGRAM_ID
        });

        // This step transfers ownership from System program to Token Program
        // This should likely be named, initialize an SPL token holding/receiver account
        const initializeTokenInstruction = createInitializeAccount3Instruction(
            receiver.publicKey,
            mint.publicKey,
            payer.publicKey,
            TOKEN_PROGRAM_ID
        );

        // ATA - Associated Token Account
        const associatedTokenAccount = await getAssociatedTokenAddress(
            mint.publicKey,
            payer.publicKey,
            false,
            TOKEN_PROGRAM_ID
        );

        const createAtaInstructions =  createAssociatedTokenAccountIdempotentInstruction(
            payer.publicKey,
            associatedTokenAccount,
            payer.publicKey,
            mint.publicKey,
            TOKEN_PROGRAM_ID
        );

        // Creating an atomic transaction for Mint creation
        const transaction = new Transaction().add(
            bookMintAccountInstruction,
            initializeMintInstruction,
            bookTokenAccountInstruction,
            initializeTokenInstruction,
            createAtaInstructions
        );

        // Why was I getting an error for not including 'receiver( Token Account)'
        // It is just receiving balance, not sending anything.
        // Why is it expected to sign?
        const signature = await sendAndConfirmTransaction(
            connection,
            transaction,
            [payer,mint]
        );

        console.log(transaction);
        console.log(
            `
            Mint Created !!
            Check transaction:\nhttps://explorer.solana.com/tx/${signature}?cluster=devnet
            `
        );

    } catch(error) {
        // Catching a Transaction error.
        // I saw this when I added a few more steps and ran the code with the same keys
        if ( error instanceof SendTransactionError){
            const transactionErrorDetails = await  error.getLogs(connection);
            console.log(transactionErrorDetails);
            return
        }

        console.log(`Oops, something went wrong: ${error}`)
    }
})()
