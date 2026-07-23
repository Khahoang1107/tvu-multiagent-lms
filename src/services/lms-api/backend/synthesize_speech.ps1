param(
    [Parameter(Mandatory = $true)][string]$TextFile,
    [Parameter(Mandatory = $true)][string]$OutputFile
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$text = [System.IO.File]::ReadAllText($TextFile, [System.Text.Encoding]::UTF8)
$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
$viVoice = $speaker.GetInstalledVoices() |
    Where-Object { $_.VoiceInfo.Culture.Name -eq 'vi-VN' } |
    Select-Object -First 1
if ($viVoice) {
    $speaker.SelectVoice($viVoice.VoiceInfo.Name)
}
$speaker.Rate = -1
$speaker.Volume = 100
$speaker.SetOutputToWaveFile($OutputFile)
$speaker.Speak($text)
$speaker.Dispose()
