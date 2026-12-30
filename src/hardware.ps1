$ErrorActionPreference = 'Stop';
try {
  function Read-VideoMemory($id) {
    try {
      $key = (Get-ItemProperty -LiteralPath ('HKLM:\SYSTEM\CurrentControlSet\Enum\' + $id) -Name Driver).Driver;
      $bytes = (Get-ItemProperty -LiteralPath ('HKLM:\SYSTEM\CurrentControlSet\Control\Class\' + $key) -Name 'HardwareInformation.qwMemorySize').'HardwareInformation.qwMemorySize';
      if ($bytes -is [byte[]] -and $bytes.Length -eq 8) { return [BitConverter]::ToUInt64($bytes, 0) };
      if (($bytes -is [long] -or $bytes -is [uint64]) -and $bytes -gt 0) { return [uint64]$bytes }
    } catch { return $null }
  };
  $pc = Get-CimInstance Win32_ComputerSystem -ErrorAction SilentlyContinue;
  $report = [ordered]@{
    schema = 'first-boot.hardware';
    version = 1;
    data = [ordered]@{
      CPU = @(Get-CimInstance Win32_Processor | Select-Object Name);
      GPU = @(Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue | Select-Object Name,
        @{Name='VRAMSource';Expression={'HardwareInformation.qwMemorySize'}},
        @{Name='VRAMBytes';Expression={Read-VideoMemory $_.PNPDeviceID}});
      Memory = @(Get-CimInstance Win32_PhysicalMemory -ErrorAction SilentlyContinue | Select-Object Manufacturer,PartNumber,Capacity,Speed,ConfiguredClockSpeed);
      BIOS = @(Get-CimInstance Win32_BIOS -ErrorAction SilentlyContinue | Select-Object SMBIOSBIOSVersion);
      RAM_GB = [math]::Round($pc.TotalPhysicalMemory / 1GB, 1);
      Disks = @(Get-CimInstance Win32_DiskDrive -ErrorAction SilentlyContinue | Select-Object Model,Size);
      Board = @(Get-CimInstance Win32_BaseBoard -ErrorAction SilentlyContinue | Select-Object Manufacturer,Product);
      PC = @($pc | Select-Object Manufacturer,Model);
      Windows = @(Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue | Select-Object Caption,BuildNumber,OSArchitecture)
    }
  };
  $json = ConvertTo-Json -InputObject $report -Depth 6 -Compress;
  try {
    Set-Clipboard -Value $json;
    Write-Host 'DONE. Report copied.'
  } catch {
    Write-Host 'Clipboard unavailable. Copy the JSON below manually.';
    Write-Output $json
  }
} catch {
  Write-Host ('ERROR: ' + $_.Exception.Message)
}
