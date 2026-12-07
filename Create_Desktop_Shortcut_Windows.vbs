Option Explicit
Dim fso, sh, baseDir, launcher, desktop, shortcutPath, sc
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh  = CreateObject("WScript.Shell")

baseDir  = fso.GetParentFolderName(WScript.ScriptFullName)
launcher = baseDir & "\Launch_ProposalForge_Windows.bat"

If Not fso.FileExists(launcher) Then
    MsgBox "Could not find Launch_ProposalForge_Windows.bat in this folder. Please extract the ZIP first.", vbExclamation, "ProposalForge AI"
    WScript.Quit 1
End If

desktop = sh.SpecialFolders("Desktop")
shortcutPath = desktop & "\ProposalForge AI.lnk"

Set sc = sh.CreateShortcut(shortcutPath)
sc.TargetPath = launcher
sc.WorkingDirectory = baseDir
sc.WindowStyle = 7
sc.Description = "ProposalForge AI — 100% Offline Executive PPT Studio"
sc.IconLocation = "shell32.dll,23"
sc.Save

MsgBox "Desktop shortcut 'ProposalForge AI' created successfully!" & vbCrLf & vbCrLf & "Double-click the icon on your Desktop anytime to launch ProposalForge AI offline.", vbInformation, "ProposalForge AI"
