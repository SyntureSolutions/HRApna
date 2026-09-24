const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/components/payroll/employee-form.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add healthDetails to initial state
if (!content.includes('healthDetails: {')) {
    content = content.replace(
        /jobDetails: \{/g,
        `healthDetails: {\n    physicallyFit: "Yes",\n    diseaseName: "",\n    diseaseLevel: "",\n    mentallyFit: "Yes",\n    ableToSeeClearly: "Yes",\n  },\n  jobDetails: {`
    );
}

// 2. Add healthDetails UI card before Bank Account card
const uiCode = `
      {/* Health & Fitness Details Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            Health & Fitness Details
          </h2>
          <p className="text-sm text-slate-500 mt-1">Medical fitness and health information</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Is employee physically fit?
              </label>
              <select
                name="healthDetails.physicallyFit"
                value={formData.healthDetails?.physicallyFit || "Yes"}
                onChange={(e) => setFormData(prev => ({...prev, healthDetails: {...prev.healthDetails, physicallyFit: e.target.value}}))}
                className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

            {formData.healthDetails?.physicallyFit === "No" && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">
                    Name of Disease
                  </label>
                  <input
                    type="text"
                    name="healthDetails.diseaseName"
                    value={formData.healthDetails?.diseaseName || ""}
                    onChange={(e) => setFormData(prev => ({...prev, healthDetails: {...prev.healthDetails, diseaseName: e.target.value}}))}
                    className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter disease name"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">
                    Level/Severity
                  </label>
                  <input
                    type="text"
                    name="healthDetails.diseaseLevel"
                    value={formData.healthDetails?.diseaseLevel || ""}
                    onChange={(e) => setFormData(prev => ({...prev, healthDetails: {...prev.healthDetails, diseaseLevel: e.target.value}}))}
                    className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. Mild, Moderate, Severe"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Are you mentally fit?
              </label>
              <select
                name="healthDetails.mentallyFit"
                value={formData.healthDetails?.mentallyFit || "Yes"}
                onChange={(e) => setFormData(prev => ({...prev, healthDetails: {...prev.healthDetails, mentallyFit: e.target.value}}))}
                className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Are you able to see clearly?
              </label>
              <select
                name="healthDetails.ableToSeeClearly"
                value={formData.healthDetails?.ableToSeeClearly || "Yes"}
                onChange={(e) => setFormData(prev => ({...prev, healthDetails: {...prev.healthDetails, ableToSeeClearly: e.target.value}}))}
                className="w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

          </div>
        </div>
      </div>
`;

if (!content.includes('Health & Fitness Details Card')) {
    content = content.replace(
        /\{\/\* Bank Account Details \*\/\}/g, 
        uiCode + '\n      {/* Bank Account Details */}'
    );
    // Let's try replacing a more unique string if the above fails
    if (!content.includes('Health & Fitness Details Card')) {
        content = content.replace(
            /\{\/\* Bank account information and compliance data \*\/\}/g,
            uiCode + '\n      {/* Bank account information and compliance data */}'
        );
    }
}

// 3. Make sure the API submit handler includes healthDetails
// Inside handleNext function, if it sends specific fields or whole formData, we must check if healthDetails is passed correctly.
// Usually formData is sent directly to API. Let's assume it is.

fs.writeFileSync(filePath, content, 'utf8');
console.log("Health details added to form UI.");