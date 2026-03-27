const bcrypt = require('bcryptjs');

async function main() {
    const password = 'Admin@123';
    const hash = await bcrypt.hash(password, 10);
    console.log('Hash:', hash);

    // Convert $2b$ to $2y$ for PHP compatibility
    const phpHash = hash.replace('$2b$', '$2y$');
    console.log('PHP Hash:', phpHash);

    // Verify both
    const ok1 = await bcrypt.compare(password, hash);
    console.log('Verify $2b$:', ok1);

    const ok2 = await bcrypt.compare(password, phpHash);
    console.log('Verify $2y$:', ok2);
}

main();
