sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "com/xcaret/productsheet/utils/Services",
    "com/xcaret/productsheet/utils/SelectDialogs",
    "com/xcaret/productsheet/utils/I18n",
    "com/xcaret/productsheet/utils/Users"
], (Controller, Services, SelectDialogs, I18n, Users) => {
    "use strict";

    return Controller.extend("com.xcaret.productsheet.controller.Main", {
        onInit: async function() {
            this.getOwnerComponent().getRouter()
				.getRoute("Main")
				.attachPatternMatched(this._onPatternMatched, this);
            let deleteSession = await Services.DeleteUserSessions();
        },

        _onPatternMatched: async function(){
            let oModel = new sap.ui.model.json.JSONModel();
            this.getView().setModel(oModel, "JSONModel");
            Services.UpdateUser();
            Services.getRolUser(this);
            let deleteAllSession = await Services.DeleteAllSessions();
            this._onQuery();
            //Services.getProductSheets(this, null);
            Services.getMaterials(this, "$select=MATNR,MARA.NAME", null, true);
            let x = 0;
        },

        _onQuery: async function () {
            try {
                let oIdMultiIn = this.byId("idIDMultiInput");
                let oNameMultiIn = this.byId("idNameMultiInput");
                let oCreationMultiIn = this.byId("idErnamMultiInput");
                let oMaterialMultiIn = this.byId("idMaterialMultiInput");
                let oDateInput = this.byId("idErdatDateRangeSelection");
                let oIconTabBar = this.byId("idMainIconTabBar");

                let oIdTokens = oIdMultiIn.getTokens().map(token => token.getText());
                let oNameTokens = oNameMultiIn.getTokens().map(token => token.getKey());
                let oCreationTokens = oCreationMultiIn.getTokens().map(token => token.getKey());
                let oMaterialTokens = oMaterialMultiIn.getTokens().map(token => token.getKey());
                let dInitDate = oDateInput.getDateValue();
                let dEndDate = oDateInput.getSecondDateValue();
                let sInitDate;
                let sEndDate;
                if(dInitDate && dEndDate){
                    sInitDate = `${dInitDate.getFullYear()}-${String(dInitDate.getMonth() + 1).padStart(2, '0')}-${String(dInitDate.getDate()).padStart(2, '0')}`;
                    sEndDate = `${dEndDate.getFullYear()}-${String(dEndDate.getMonth() + 1).padStart(2, '0')}-${String(dEndDate.getDate()).padStart(2, '0')}`;
                }
                let oStatus = oIconTabBar.getSelectedKey();

                // Construcción del filtro dinámico
                let oIdFilter = oIdTokens.map(token => `T0HDH.ID_HOJA EQ '${token}'`).join(" OR ");
                let oNameFilter = oNameTokens.map(token => `T0HDH.NAME EQ '${token}'`).join(" OR ");
                let oCreationFilter = oCreationTokens.map(token => `T0HDH.ERNAME EQ '${token}'`).join(" OR ");
                let oMaterialFilter = oMaterialTokens.map(token => `MARA.MATNR EQ '${token}'`).join(" OR ");
                let oStatusFilter = 
                    oStatus === 'Active' ? `T0HDH.STATUS EQ '1'` :
                    oStatus === 'Inactive' ? `T0HDH.STATUS EQ '2'` :
                    "";

                let finalFilter = [];
                if (oIdFilter) finalFilter.push(`(${oIdFilter})`);
                if (oNameFilter) finalFilter.push(`(${oNameFilter})`);
                if (oCreationFilter) finalFilter.push(`(${oCreationFilter})`);
                if (oMaterialFilter) finalFilter.push(`(${oMaterialFilter})`);
                if (oStatusFilter) finalFilter.push(`(${oStatusFilter})`);
                if (sInitDate && sEndDate) finalFilter.push(`(T0HDH.ERDATE BETWEEN DATE '${sInitDate}' AND DATE '${sEndDate}')`);
                let filterQuery = finalFilter.length ? `$filter=${finalFilter.join(" AND ")}` : "";

                let host = Services.getHost();
                let url = `${host}/ProductSheet?${filterQuery}`;
                let response = await fetch(url, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                let oModel = this.getView().getModel("JSONModel");
                oModel.setProperty("/ProductSheets", responseData.result);

                // Deletes repetead for filters
                let oFilteredName = Array.from(new Map(responseData.result.map(item => [item.NAME, item])).values());
                let oFilteredCreation = Array.from(new Map(responseData.result.map(item => [item.ERNAME, item])).values());
                oModel.setProperty("/filteredName", oFilteredName);
                oModel.setProperty("/filteredCreation", oFilteredCreation);

            } catch (error) {
                console.error(error);
            }
        },

        onMultiInputIdValueHelpRequest: function(oEvent){
            let i18n = I18n.getTranslations(this);
            SelectDialogs.Create(oEvent, this, "ID", "ProductSheets", i18n.getText("Main_Filter_ID"), "{ID_HOJA}", null, "ID_HOJA");
            //
        },

        onMultiInputNameValueHelpRequest: function(oEvent){
            let i18n = I18n.getTranslations(this);
            SelectDialogs.Create(oEvent, this, "Name", "filteredName", i18n.getText("Main_T_Name"), "{NAME}", null, "NAME");
            //
        },

        onMultiInputCreationValueHelpRequest: function(oEvent){
            let i18n = I18n.getTranslations(this);
            SelectDialogs.Create(oEvent, this, "Ernam", "filteredCreation", i18n.getText("Main_T_CreatedBy"), "{CREATION_NAME} {CREATION_LNAME}", "{ERNAME}", "CREATION_NAME");
            //
        },

        onMultiInputMaterialValueHelpRequest: function(oEvent){
            let i18n = I18n.getTranslations(this);
            SelectDialogs.Create(oEvent, this, "Material", "Material", "Material", "{NAME}", "{MATNR}", "NAME");
            //
        },
        

        onFilterBarSearch: function(){
            this._onQuery();
        },

        onIconTabBarSelect: function(){
            this._onQuery();
        },

        onButtonCreatePress: function(){
            let oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("Item", {
                ID_Document: "New"
            });
        },

        onColumnListItemItemPress: function(oEvent){
            let oObject = oEvent.getSource();
            let oBindingContext = oObject.getBindingContext("JSONModel");
            let sPath = oBindingContext.getPath();
            let oModel = this.getView().getModel("JSONModel");
            let x = 0;
            let oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("Item", {
                ID_Document: oModel.getProperty(`${sPath}/ID_HOJA`)
            });
        },

        onMultiInputTokenUpdate: function(){
            //debugger;
        },
    });
});