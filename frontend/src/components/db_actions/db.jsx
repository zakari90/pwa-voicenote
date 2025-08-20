
const DbActions = {}
const api_url = import.meta.env.VITE_APP_API_URL;

DbActions.SaveToServer = async function (objectToSave) {
    try {
        const response = await fetch(api_url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(objectToSave)
        });

        if (!response.ok) {
            throw new Error(`HTTP Error! Status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error("Failed to save:", error);
        return null;
    }
}

export default DbActions;
