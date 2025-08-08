sap.ui.define([
    "com/xcaret/productsheet/utils/Users"
], function (Users) {
    "use strict";

    return {
        getHost: function(){ /// ------ Main | Item ------ ///
            // Set host
            let host = "";
            var sHost = window.location.hostname;
            if (sHost.includes("btpdev")) {
                host = "https://experiencias-xcaret-parques-s-a-p-i-de-c-v--xc-btpdev-15aca4ac6.cfapps.us10-001.hana.ondemand.com";
            } else if (sHost.includes("qas-btp")) {
                host = "https://node.cfapps.us10-001.hana.ondemand.com";
            } else if (sHost.includes("prd-btp")) {
                host = "https://node-api-prd.cfapps.us10-001.hana.ondemand.com";
            } else if (sHost.includes("-workspaces-")) {
                host = "https://experiencias-xcaret-parques-s-a-p-i-de-c-v--xc-btpdev-15aca4ac6.cfapps.us10-001.hana.ondemand.com";
            }

            return host;
        },

        getRolUser: async function(controller){ /// ------ Main | Item ------ ///
            let view = controller.getView();
            let host = this.getHost();
            let oUserInfo = Users.getUserInfo();
            try {
                let response = await fetch(host + `/Rol?$filter=EMAIL EQ '${oUserInfo.sEmail}' AND ID EQ '010'`, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                if(responseData.length === 0) return "No Data";
                let oModel = view.getModel("JSONModel");
                oModel.setProperty(`/RolUser`, responseData.result);
            } catch (error) {
                return console.error(error);
            }
        },


        /// ---------- Product Sheets ---------- ///
        getProductSheets: async function(controller, filter){ /// ------ Main ------ ///
            let view = controller.getView();
            let host = this.getHost();
            let Filter = "";
            if(filter) Filter = filter;
            try {
                let response = await fetch(host + `/ProductSheet`, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                if(responseData.length === 0) return "No Data";
                let oModel = view.getModel("JSONModel");
                oModel.setProperty(`/ProductSheets`, responseData.result);
            } catch (error) {
                return console.error(error);
            }
        },

        getProductSheet: async function(controller, DocumentId){ /// ------ Item ------ ///
            let view = controller.getView();
            let host = this.getHost();
            try {
                let response = await fetch(host + `/ProductSheet/${DocumentId}`, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                if(responseData.length === 0) return "No Data";
                let oModel = view.getModel("JSONModel");
                oModel.setProperty(`/ProductSheet`, responseData.response);
                oModel.setProperty(`/MaterialList`, responseData.response.items);
            } catch (error) {
                return console.error(error);
            }
        },

        /**
         * @param {com.xcaret.productsheet.controller.Item} oController
         * @param {Array} oBody
         */
        postProductSheet: async function (oController, oBody) {
            let host = this.getHost();
            // Get Service Info
            try {
                let response = await fetch(host + `/ProductSheet`, {
                    method: "POST" ,
                    headers: { "Content-Type" : "application/json" },
                    body: JSON.stringify(oBody)
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                let responseData = await response.json();
                return responseData.result;
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },

        putProductSheet: async function (oController, DocumentId, oBody) {
            let host = this.getHost();
            // Get Service Info
            try {
                let response = await fetch(host + `/ProductSheet/${DocumentId}`, {
                    method: "PUT" ,
                    headers: { "Content-Type" : "application/json" },
                    body: JSON.stringify(oBody)
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                let responseData = await response.json();
                return responseData.result;
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },


        /// ---------- Materials ---------- ///
        getMaterials: async function(controller, Select, Filter, Distinct){ /// ------ Item ------ ///
            let view = controller.getView();
            let host = this.getHost();
            let params = [];
            if (Filter) params.push(Filter);
            if (Select) params.push(Select);
            let sParams = params.length ? `?${params.join("&")}` : "";
            try {
                let response = await fetch(host + `/Materials${sParams}`, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                if(responseData.length === 0) return false;
                let aDistinctMaterials = responseData.result;
                if(Distinct) aDistinctMaterials = Array.from(new Map(responseData.result.map(item => [item.NAME, item])).values());
                let oModel = view.getModel("JSONModel");
                oModel.setProperty(`/Material`, aDistinctMaterials);
                return true;
            } catch (error) {
                return console.error(error);
            }
        },

        getMaterialsDistinct: async function(controller, Select, Filter){ /// ------ Item ------ ///
            let view = controller.getView();
            let host = this.getHost();
            let params = [];
            if (Filter) params.push(Filter);
            if (Select) params.push(Select);
            let sParams = params.length ? `?${params.join("&")}` : "";
            try {
                let response = await fetch(host + `/Materials${sParams}`, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                if(responseData.length === 0) return false;
                let aDistinctMaterials = Array.from(new Map(responseData.result.map(item => [item.NAME, item])).values());
                let oModel = view.getModel("JSONModel");
                oModel.setProperty(`/Material`, aDistinctMaterials);
                return true;
            } catch (error) {
                return console.error(error);
            }
        },


        /// ---------- Ranges ---------- ///
        getRange: async function (controller) { // Controller, API Route and Model name, Filter
            let view = controller.getView();
            let host = this.getHost();
            //let Filter = "";
            //if(filter) Filter = filter;
            try {
                //let response = await fetch(host + `${api}${Filter}`, { method: "GET" });
                let response = await fetch(host + `/Ranges/query?OBJECT=HD`, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                let oModel = view.getModel("JSONModel");
                oModel.setProperty(`/Range`, responseData[0]);
                if(responseData.length) return responseData.length;
                return 0;
            } catch (error) {
                return console.error(error);
            }
        },

        UpdateRange: async function(oController, Body){
            // Get host
            let host = this.getHost();
            // Get Service Info
            try {
                let response = await fetch(host + `/Ranges/HD`, {
                    method: "PUT" ,
                    headers: { "Content-Type" : "application/json" },
                    body: JSON.stringify(Body)
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                let responseData = await response.json();
                return responseData.result;
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },

        /// ---------- Users ---------- ///
        UpdateUser: async function(){
            let sHost = this.getHost();
            let oUserInfo = Users.getUserInfo();
            try {
                let response = await fetch(sHost + `/User/${oUserInfo.sUserId}`, {
                    method: "PUT" ,
                    headers: { "Content-Type" : "application/json" },
                    body: JSON.stringify({
                        NAME : oUserInfo.sFirstName,
                        LNAME : oUserInfo.sLastName,
                        EMAIL : oUserInfo.sEmail
                    })
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                let responseData = await response.json();
                return responseData.result;
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },

        
        /// ---------- Sessions ---------- ///
        GetSession: async function(controller, sDocumentId){
            let view = controller.getView();
            let host = this.getHost();
            //let oUser = Users.getUserInfo();
            try {
                let response = await fetch(host + `/Session?$filter=TABLE_NAME EQ 'T0HDP' AND INT_ID EQ '${sDocumentId}'`, { method: "GET" });
                if (!response.ok) throw new Error(`${response.error}`);
                let responseData = await response.json();
                if(responseData.error) return false;
                if(!responseData.result.length) return false;
                let oSession = responseData.result[0];
                let oModel = view.getModel("JSONModel");
                oModel.setProperty(`/Session`, oSession);
                return true;
            } catch (error) {
                return console.error(error);
            }
        },

        /**
         * @param {com.xcaret.productsheet.controller.Item} oController
         * @param {Array} oBody
         */
        PostSession: async function (oController, oBody) {
            let host = this.getHost();
            // Get Service Info
            try {
                let response = await fetch(host + `/Session`, {
                    method: "POST" ,
                    headers: { "Content-Type" : "application/json" },
                    body: JSON.stringify(oBody)
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                let responseData = await response.json();
                return responseData.result;
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },

        /**
         * @param {com.xcaret.productsheet.controller.Item} oController
         * @param {Array} oBody
         */
        UpdateSession: async function (oController, oBody) {
            let host = this.getHost();
            // Get Service Info
            try {
                let response = await fetch(host + `/Session`, {
                    method: "PUT" ,
                    headers: { "Content-Type" : "application/json" },
                    body: JSON.stringify(oBody)
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                let responseData = await response.json();
                return responseData.result;
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },

        DeleteSession: async function (DocumentID) { // Deletes Current Editing
            let host = this.getHost();
            let oUser = Users.getUserInfo();
            let sTable = "T0HDP";
            // Get Service Info
            try {
                let response = await fetch(host + `/Session/${sTable}/${DocumentID}/${oUser.sUserId}`, {
                    method: "DELETE" 
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                return "Errased"
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },

        DeleteUserSessions: async function () { // Deletes All Sessions if it is in initial screen
            let host = this.getHost();
            let oUser = Users.getUserInfo();
            let sTable = "T0HDP";
            // Get Service Info
            try {
                let response = await fetch(host + `/AllUserSession/${sTable}/${oUser.sUserId}`, {
                    method: "DELETE" 
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                return "Errased"
            } catch (error) {
                return `Error: ${error.message}`;
            }
        },

        DeleteAllSessions: async function () { // Deletes All Sessions that exceeds more than 5 mins with inactivity
            let host = this.getHost();
            let datetime = Date.now() - 300000;
            let sTable = "T0HDP";
            // Get Service Info
            try {
                let response = await fetch(host + `/AllSession/${sTable}/${datetime}`, {
                    method: "DELETE" 
                });
                if (!response.ok) throw new Error(`${await response.text()}`);
                return "Errased"
            } catch (error) {
                return `Error: ${error.message}`;
            }
        }
    };
});