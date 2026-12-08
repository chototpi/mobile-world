async function loadPiVerify() {

    const uid = localStorage.getItem("uid");

    if (!uid) return;

    try {

        const res = await fetch("/payofpi-backend/piverify/status", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ uid })
        });

        const data = await res.json();

        console.log("Status:", data);

        const el = document.getElementById("pi-verify");

        if (!data.success) {

            el.innerHTML = `
                <button style="background:#6898b3; color:white; border:none; padding:3px 9px; border-radius:5px; cursor:pointer;"
                        onclick="startPiVerify()">
                    Pi Verify
                </button>`;

            return;
        }

        switch (data.pi_verify || "none") {

            case "approved":

                el.innerHTML = `
                    <span style="color:green;font-weight:normal;">
                        Verified
                    </span>`;
                break;

            case "pending_review":

                el.innerHTML = `
                    <span style="color:#f59e0b;">
                        ⏳ Pending Review
                    </span>`;
                break;

            case "started":

                el.innerHTML = `
			        <button style="background:#6898b3; color:white; border:none; padding:3px 9px; border-radius:5px; cursor:pointer;"
                        onclick="startPiVerify()">
                    Pi Verify
                </button>`;
                break;

            case "rejected":

                el.innerHTML = `                  
                    <button style="background:#dc2626; color:white; border:none; padding:3px 9px; border-radius:5px; cursor:pointer;"
                            onclick="startPiVerify()">
                        Rejected! Please Verify Again!
                    </button>`;
                break;

            case "failed":

                el.innerHTML = `                  
                    <button style="background:#dc2626; color:white; border:none; padding:3px 9px; border-radius:5px; cursor:pointer;"
                            onclick="startPiVerify()">
                        Error! Please Try Again!
                    </button>`;
                break;

            default:

                el.innerHTML = `
                    <button style="background:#6898b3; color:white; border:none; padding:3px 9px; border-radius:5px; cursor:pointer;"
                            onclick="startPiVerify()">
                        Pi Verify
                    </button>`;
        }

    } catch (err) {

        console.error(err);

    }

}

loadPiVerify();
	
async function startPiVerify() {

    const uid = localStorage.getItem("uid");

    if (!uid) {
        alert("UID not found.");
        return;
    }

    try {

        // 1. Đồng bộ trạng thái từ PiVerify
        const syncRes = await fetch("/payofpi-backend/piverify/sync-status", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ uid })
        });

        const syncData = await syncRes.json();

        console.log("Sync Status:", syncData);

        if (syncData.success && syncData.status === "approved") {

            alert("✅ Your Pi account has already been verified.");

            loadPiVerify();

            return;

        }

        // 2. Chưa Verify -> tạo Session
        const res = await fetch("/payofpi-backend/piverify/create-session", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ uid })
        });

        const data = await res.json();

        console.log("Create Session:", data);

        if (!data.success) {

            alert(
                typeof data.error === "string"
                    ? data.error
                    : JSON.stringify(data.error)
            );

            return;
        }

        if (!data.hosted_flow_url) {
            alert("Hosted Flow URL not found.");
            return;
        }

        // 3. Hiển thị popup
        showKycModal(data.hosted_flow_url);

    } catch (err) {

        console.error(err);
        alert("Unable to connect to server.");

    }

}

function showKycModal(url){

    document.getElementById("kycLink").href = url;

    document.getElementById("kycModal").style.display = "flex";

}

function closeKycModal(){

    document.getElementById("kycModal").style.display = "none";

}
