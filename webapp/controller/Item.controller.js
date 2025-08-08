sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"com/xcaret/productsheet/utils/Services",
	"com/xcaret/productsheet/utils/TableSelectDialog",
	"com/xcaret/productsheet/utils/Json",
	"com/xcaret/productsheet/utils/Inputs",
	"com/xcaret/productsheet/utils/Dialogs",
	"com/xcaret/productsheet/utils/I18n",
	"com/xcaret/productsheet/utils/Tables",
	"com/xcaret/productsheet/utils/Images",
	"com/xcaret/productsheet/utils/Users"
], (Controller, Services, TableSelectDialog, Json, Inputs, Dialogs, I18n, Tables, Images, Users) => {
	"use strict";

	return Controller.extend("com.xcaret.productsheet.controller.Item", {
        onInit() { //-----------------------------------------------------------------------------------------//
			this.getOwnerComponent().getRouter()
				.getRoute("Item")
				.attachPatternMatched(this._onPatternMatched, this);
        },

        _onPatternMatched: async function(oEvent){
			// ----------------- Back Button ----------------- //
			let date = Date.now();
			this.getOwnerComponent().getService("ShellUIService").then(async function(oShellService) {
				oShellService.setBackNavigation(async function() {
					let i18n = I18n.getTranslations(this);
					let oModel = this.getView().getModel("JSONModel");
					let oView = oModel.getProperty("/View");
					if (oView.Enabled === false || oView.Visible === false){ 
						window.history.go(-1); 
						return; 
					}
					Dialogs.Warning(this, i18n.getText("IV_Msn_Leave_Screen")).then(async function (bResponse) {
						if (bResponse){
							let deleteSession = await Services.DeleteSession(sDocumentId);
							clearInterval(this._sessionInterval);
			  				this._sessionInterval = null;
							window.history.go(-1);
						}
					}.bind(this));
				}.bind(this));
			}.bind(this));
			// ----------------- Back Button ----------------- //
			let i18n = I18n.getTranslations(this);
			this._oMaterialDialog = null;
            let oNewModel = new sap.ui.model.json.JSONModel();
			oNewModel.setData({ ProductSheet: {}, 
				View: { Enabled: false, Visible: true, Footer: false }, 
				MessageStrip: { Text: ""},
				EditButton: { Enabled: true },
				SaveButton: { Enabled: true }
			});
            this.getView().setModel(oNewModel, "JSONModel");
			Services.getRolUser(this);
			let rMaterial = Services.getMaterials(this, "$select=MATNR,GROES,MARA.MEINS,MARA.NAME,ASSET,STAND,PATR", null, false);
			var oArgs = oEvent.getParameter("arguments");
			let sDocumentId = oArgs.ID_Document;
			oNewModel.setProperty("/View/DocumentType", sDocumentId);
			if(sDocumentId === "New"){
				oNewModel.setProperty("/View/Enabled", true);
				oNewModel.setProperty("/View/Visible", false);
			}else{
				await Services.getProductSheet(this, sDocumentId);
				let oModel = this.getView().getModel("JSONModel");
				let aMaterialListData = oModel.getProperty("/MaterialList");
				Images.setImages(aMaterialListData, oModel);
				let bSession = await Services.GetSession(this, sDocumentId);
				if(!bSession) return;
				oNewModel.setProperty("/EditButton/Enabled", false);
				oNewModel.setProperty("/SaveButton/Enabled", false);
				oNewModel.setProperty("/View/Footer", true);
				let oSession = this.getView().getModel("JSONModel").getProperty("/Session");
				oNewModel.setProperty("/MessageStrip/Text", i18n.getText("I_F_Blocked", [`${oSession.CREATION_NAME} ${oSession.CREATION_LNAME}`]));
			}
        },

		onButtonChangeStatusPress: function () {
			let oModel = this.getView().getModel("JSONModel");
			let sStatus = oModel.getProperty("/ProductSheet/STATUS");
			if(sStatus === "1") oModel.setProperty("/ProductSheet/STATUS", "2");
			else oModel.setProperty("/ProductSheet/STATUS", "1");
		},

		onButtonSavePress: async function(){
			Inputs.SetInitSave(this);
			let i18n = I18n.getTranslations(this);
			let oModel = this.getView().getModel("JSONModel");

			let sName = oModel.getProperty("/ProductSheet/NAME") || "";
			sName = sName.trim();
			if(!!sName === false){
				let oInputName = this.byId("idNameInput");
				Inputs.SetError(oInputName, i18n.getText("IV_Msg_Name_Mandatory"));
				return;
			}

			let aMaterialList = oModel.getProperty("/MaterialList") || [];
			if(aMaterialList.length === 0){
				Dialogs.Error(this, i18n.getText("IV_Msn_No_Table_Data"));
				return;
			}
			let sDocumentType = oModel.getProperty("/View/DocumentType");
			if(sDocumentType === "New"){ // Creation Method
				let oProductSheets = await Json.createProductSheet(this);
				let sResponse = await Services.postProductSheet(this, oProductSheets);
				if(sResponse.startsWith(`Error: `)){
					Dialogs.Error(this, JSON.parse(sResponse.substring(7)).error);
					return;
				}

				// Update Range
				let aRange = Json.GetRange(this);
				let responseRange = await Services.UpdateRange(this, aRange);
				if(responseRange.startsWith(`Error: `)){
					Dialogs.Error(this, JSON.parse(responseRange.substring(7)).error);
					//return;
				};

				let oRange = oModel.getProperty("/Range");
				Dialogs.Success(this, `${i18n.getText("IV_Msg_Created_Correctly")} ID: ${oRange.COUNT}`);
			}
			else{ // Modification Method
				let sDocumentId = oModel.getProperty("/ProductSheet/ID_HOJA");
				let oProductSheet = Json.updateProductSheet(this);
				let sResponse = await Services.putProductSheet(this, sDocumentId, oProductSheet);
				if(sResponse.startsWith(`Error: `)){
					Dialogs.Error(this, JSON.parse(sResponse.substring(7)).error);
					return;
				}
				let deleteSession = await Services.DeleteSession(sDocumentId);
				clearInterval(this._sessionInterval);
  				this._sessionInterval = null;
				Dialogs.Success(this, `${i18n.getText("IV_Msg_Updated_Correctly")} ID: ${sDocumentId}`);
			}
			await new Promise(resolve => setTimeout(resolve, 2500));
			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("Main");
		},

		onButtonEditPress: async function(){
			let oModel = this.getView().getModel("JSONModel");
			let oViewEnabled = oModel.getProperty("/View/Enabled");
			if(oViewEnabled){
				let oDocument = oModel.getProperty("/View");
				let deleteSession = await Services.DeleteSession(oDocument.DocumentType);
				clearInterval(this._sessionInterval);
  				this._sessionInterval = null;
				oModel.setProperty("/View/Enabled", false);
			}
			else{
				let oSessions = Json.CreateSession(this);
				let createSession = await Services.PostSession(this, oSessions);
				this._sessionInterval = setInterval(async() =>{
					let updateSession = await Services.UpdateSession(this, Json.UpdateSession(this));
				}, 60000);
				oModel.setProperty("/View/Enabled", true);
			}
		},

		onNameInputLiveChange: function(oEvent){
			let oInputName = oEvent.getSource();
			let sValue = oEvent.getParameter("newValue");
			sValue = sValue.toUpperCase();
			oInputName.setValue(sValue);
		},

		onButtonMaterialReferencePress: function(){
			TableSelectDialog.CreateMaterial(this);
		},

		onColumnListItemPress: function(){

		},

		onButtonStatusPress: function(oEvent){
			let oModel = this.getView().getModel("JSONModel");
			let oButton = oEvent.getSource();
			let oColumnListItem = oButton.getParent();
			let oBindingContext = oColumnListItem.getBindingContext("JSONModel");
			let sPath = oBindingContext.getPath();
			let sStatus = oModel.getProperty(`${sPath}/STATUSP`);
			if(sStatus === "1") oModel.setProperty(`${sPath}/STATUSP`, "2");
			else oModel.setProperty(`${sPath}/STATUSP`, "1");
		}
	});
});