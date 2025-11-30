const axios = require("axios");

module.exports = async function (context, req) {
    const issue = req.body.issue;
    const key = issue.key;
    const summary = issue.fields.summary;

    // Normalizar nombre
    const branchName = `feature/${key}-${summary.toLowerCase().replace(/ /g, "-")}`;

    // Azure DevOps settings
    const organization = "AlcalaSoftRD";
    const project = "DevOps";
    const repoId = "JiraFuntions";

    const pat = process.env.AZURE_PAT;
    const auth = Buffer.from(`:${pat}`).toString("base64");

    // Obtener commit base
    const base = await axios.get(
      `https://dev.azure.com/${organization}/${project}/_apis/git/repositories/${repoId}/refs?filter=heads/main`,
      {
        headers: { Authorization: `Basic ${auth}` }
      }
    );

    const commitBase = base.data.value[0].objectId;

    // Crear la rama
    await axios.post(
      `https://dev.azure.com/${organization}/${project}/_apis/git/repositories/${repoId}/refs?api-version=7.1-preview.1`,
      [
        {
          "name": `refs/heads/${branchName}`,
          "oldObjectId": "0000000000000000000000000000000000000000",
          "newObjectId": commitBase
        }
      ],
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`
        }
      }
    );

    context.res = {
      body: { message: "Branch created", branch: branchName }
    };
};
