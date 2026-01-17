import { rawlist } from '@inquirer/prompts';
import { confirm } from '@inquirer/prompts';
import { input } from '@inquirer/prompts';
import * as z from "zod";

const emailParser = z.object({
  email: z.string({ error: "not text" }).email({ error: "not a.valid email" }),
});

type Choice = {
	name: string;
	value: string;
}
type ChoiceHelp = {
	message: string;
	choices: Choice[],
}
type res = {
	optionSel: string,
	detailed: boolean,
	detail: string,
}



const getInputChoice = async (runChoiceHelper: ChoiceHelp) => {
	return await rawlist(runChoiceHelper);
	/*
	return await rawlist({
       message: 'Select a package manager',
	   choices: options,
     });
	 */
};

const getInputDetail = async  (repeats: number = 2) => {
    const inputEmail = await input({ message: 'enter email for detail' });
    const em =  emailParser.safeParse({ email : inputEmail});
    if (em.error) {
        console.log(z.treeifyError(em.error));
	} else {
		return { email: em.data.email, error: false };
	}
    if (repeats > 0) {
       return await getInputDetail(--repeats);   	
	}
    return { email: "", error: true };
};

const removeChoice = (data: ChoiceHelp, name: string) => {
	data.choices.filter((choice) => {
         if( choice.name === name ) {
         	return false;
         }
	    return true;
	});
	return data;
}
const handleResult = (res: res) => {
	console.log(res);
};

const getInputExtendedInfo = async ( optionSel: string, runChoiceHelper: ChoiceHelp, nameToDetail: string ) => {
    let res = {
	     optionSel: optionSel,
	     detailed: false,
	     detail: "",
	 }	
	if (optionSel === "npm"){
        console.log("you will require detail");
	    if (await confirm({ message: 'Continue?' })) {
	        const email = await getInputDetail();
	        //email[1] is error
	        if (email.error){
                console.log("try another option?");
                const inputAcceptedAnotherOption = await confirm({ message: 'Continue?' });
	            if (inputAcceptedAnotherOption) {
	                 res.optionSel = await getInputChoice(removeChoice(runChoiceHelper, "npm"));	
	             } else {
	             	res.optionSel = '';
	             }
	         } else {
	         	 res.detailed = true;
	         	 res.detail = email.email;
	         }
	     } else {
	     //detail not wanted - reduce options
	          res.optionSel = await getInputChoice(removeChoice(runChoiceHelper, "npm"));
	     }
	 }
     handleResult(res);
};


const selectMaybeAddDetail = async (runChoiceHelper: ChoiceHelp, nameToDetail: string) => { 
    return await getInputExtendedInfo( await getInputChoice(runChoiceHelper), runChoiceHelper, nameToDetail);
}

let Options: Choice[] = [
     { name: 'npm', value: 'npm' },
     { name: 'yarn', value: 'yarn' },
     { name: 'pnpm', value: 'pnpm' },
   ];
const runChoiceHelper = {
	message: "Please select one:",
	choices: Options,
};
const detail = "npm";
selectMaybeAddDetail(runChoiceHelper, detail);
export default selectMaybeAddDetail;


