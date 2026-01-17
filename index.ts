import { rawlist } from '@inquirer/prompts';
import { confirm } from '@inquirer/prompts';
import { input } from '@inquirer/prompts';
import * as z from "zod";

const emailParser = z.object({
  email: z.string({ error: "not text" }).email({ error: "not a.valid email" }),
});

type PackageOption = {
	name: string;
	value: string;
}
type res = {
	pac: string,
	authReq: boolean,
	auth: string,
}
let packageOptions: PackageOption[] = [
     { name: 'npm', value: 'npm' },
     { name: 'yarn', value: 'yarn' },
     { name: 'pnpm', value: 'pnpm' },
   ];

const getInputPackageManager = async (options: PackageOption[]) => {
	return await rawlist({
       message: 'Select a package manager',
	   choices: options,
     });
};

const getInputEmail = async  (repeats: number = 2) => {
   const inputEmail = await input({ message: 'enter email for auth' });
   try {
        return  [emailParser.parse({ email : inputEmail}), false];
   } catch (err) {
       for ( var i = 0; i < err.issues.length; ++i) {
           console.log(err.issues[i].message);
       }
       if (repeats > 0) {
           return await getInputEmail(--repeats);   	
       }
   }
   return ["", true];
};

const removeOption = (data: packageOptions[], name: string) => {
	return data.filter((pak, i) => {
         if( pak.name === name ) {
         	return false;
         }
	    return true;
	});
}
const handleResult = (res: string) => {
	console.log(res);
};

const getInputExtendedInfo = async ( pac: string ) => {
    let res = {
	     pac: pac,
	     authReq: false,
	     auth: "",
	 }	
	if (pac === "npm"){
        console.log("you will require auth");
	    if (await confirm({ message: 'Continue?' })) {
	        const email = await getInputEmail();
	        //email[1] is error
	        if (email[1]){
                console.log("try another option?");
                const inputAcceptedAnotherOption = await confirm({ message: 'Continue?' });
	            if (inputAcceptedAnotherOption) {
	                 res.pac = await getInputPackageManager(removeOption(packageOptions, "npm"));	
	             } else {
	             	res.pac = '';
	             }
	         } else {
	         	 res.authReq = true;
	         	 res.auth = email[0];
	         }
	     } else {
	     //auth not wanted - reduce options
	          res.pac = await getInputPackageManager(removeOption(packageOptions, "npm"));
	     }
	 }
     handleResult(res);
};

await getInputExtendedInfo( await getInputPackageManager(packageOptions));

