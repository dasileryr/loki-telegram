import getpass, json, secrets, subprocess, sys
from urllib.parse import urlparse
url=input("Bridge HTTPS URL: ").strip().rstrip("/")
parts=urlparse(url)
if parts.scheme!="https" or not parts.hostname or parts.path or parts.username or parts.query or parts.fragment:
    sys.exit("Use a base HTTPS origin, without path, credentials or query.")
mode=input("Mode (worker/sites): ").strip()
if mode not in ("worker","sites"): sys.exit("Unknown mode")
bearer=getpass.getpass("Ingestion key (hidden): ").strip()
if len(bearer)<32: sys.exit("Invalid key")
pair_code=secrets.token_urlsafe(24)
data={"url":url,"mode":mode,"bearer":bearer,"pairCode":pair_code}
result=subprocess.run(["node","scripts/provision.mjs"],input=json.dumps(data),text=True)
if result.returncode==0: print("Send to your own bot within one hour: /pair "+pair_code)
else: sys.exit(result.returncode)
