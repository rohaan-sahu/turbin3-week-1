import { Keypair } from "@solana/web3.js";
import fs from 'node:fs';
import path from 'node:path';

function saveKeyPAirToFile(
    keyPair: Keypair,
    relativeFileName: string,
    serial: number
): String{
    const fileName = path.join('keypairs',`${relativeFileName}${serial}.json`);

    fs.writeFileSync(
        fileName,
        `[${keyPair.secretKey.toString()}]`,
        {encoding: 'utf-8'}
    );

    return fileName;
}

//Generate a new keypair
let kp = Keypair.generate();

// Change the second parameter to create a new file.
// Change the third param to maintain multiple keypairs of different types
let filePath = saveKeyPAirToFile(kp,'mint_keypair_',1);
console.log(
    `You've generated a new keypair: ${kp.publicKey.toBase58()}
    \nSaved to ${filePath}
    \n[${kp.secretKey}]`
);