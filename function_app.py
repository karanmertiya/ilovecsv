import azure.functions as func
import logging
from extraction_engine import process_file

app = func.FunctionApp()

@app.blob_trigger(arg_name="myblob", path="raw-data/{name}",
                  connection="AzureWebJobsStorage")
@app.blob_output(arg_name="outputblob", path="cleaned-data/{name}.csv",
                 connection="AzureWebJobsStorage")
def DataCleaningTrigger(myblob: func.InputStream, outputblob: func.Out[str]):
    logging.info(f"Python blob trigger function processed blob"
                 f"Name: {myblob.name}"
                 f"Blob Size: {myblob.length} bytes")

    try:
        # Read the raw blob bytes
        file_bytes = myblob.read()
        
        # Pass to our core extraction and cleaning engine
        csv_string = process_file(file_bytes, myblob.name)
        
        # Write the pristine CSV to the output blob
        outputblob.set(csv_string)
        
        logging.info(f"Successfully processed {myblob.name} and exported pristine CSV.")
        
    except Exception as e:
        logging.error(f"Error processing blob {myblob.name}: {e}")
        # In a real setup, we might write the raw text to a 'quarantine' container here
        raise e
