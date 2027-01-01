const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

// Windows ignores the owner-only bits in mode 0600. Create the file with a
// protected access list before writing any secrets. Pass bytes on stdin so
// neither passwords nor user-provided paths become part of a command line.
const createWindowsFile = `
$ErrorActionPreference = 'Stop'
$owner = [Security.Principal.WindowsIdentity]::GetCurrent().User
$acl = [Security.AccessControl.FileSecurity]::new()
$acl.SetAccessRuleProtection($true, $false)
$acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($owner, 'FullControl', 'Allow'))
$file = [IO.FileStream]::new($env:SPLAT_PRIVATE_PATH, [IO.FileMode]::CreateNew,
  [Security.AccessControl.FileSystemRights]::Write, [IO.FileShare]::None,
  4096, [IO.FileOptions]::None, $acl)
try { [Console]::OpenStandardInput().CopyTo($file) } finally { $file.Dispose() }
`;

function createPrivateFile(filename, contents) {
  if (process.platform !== 'win32') {
    return fs.writeFileSync(filename, contents, { mode: 0o600, flag: 'wx' });
  }
  const powershell = path.join(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe');
  execFileSync(powershell, ['-NoProfile', '-NonInteractive', '-Command', createWindowsFile], {
    env: { ...process.env, SPLAT_PRIVATE_PATH: path.resolve(filename) },
    input: Buffer.from(contents, 'utf8'), windowsHide: true, stdio: 'pipe', timeout: 15000
  });
}

module.exports = { createPrivateFile };
