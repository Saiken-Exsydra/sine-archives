$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$picker = New-Object System.Windows.Forms.OpenFileDialog
$picker.Title = 'SiNE Archives | Select character art or clips to upscale'
$picker.Multiselect = $true
$picker.Filter = 'Character media|*.jpg;*.jpeg;*.png;*.webp;*.avif;*.tif;*.tiff;*.mp4;*.mkv;*.mov;*.webm;*.avi;*.m4v'
try {
    if ($picker.ShowDialog() -ne 'OK') { exit 0 }
    $files = $picker.FileNames
    & node (Join-Path $PSScriptRoot 'cli.mjs') '--' @files
    exit $LASTEXITCODE
} finally {
    $picker.Dispose()
}
