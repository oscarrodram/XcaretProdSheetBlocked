sap.ui.define([], function () {
    "use strict";

    return {
        SetInitSave: function(oController){
            let oInputName = oController.byId("idNameInput");
            this.SetBehavior(oInputName, false, true);
        },

        SetBehavior: function(Input, Clear, Enable){
            Input.setValueState("None");
            Input.setValueStateText("");
            if(Clear){
                Input.setValue("");
            }
            if(Enable){
                Input.setEnabled(true);
            }else{
                Input.setEnabled(false);
            }
            //debugger;
        },

        SetError: function(Input, Message){
            Input.setValueState("Error");
            Input.setValueStateText(Message);
            Input.focus();
        },

        SetInformation: function(Input, Message){
            Input.setValueState("Information");
            Input.setValueStateText(Message);
            Input.focus();
        }
    };
});