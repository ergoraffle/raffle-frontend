import { useState } from "react";
import * as constant from "../../statics";
import preview from '../../assets/img/preview.png';
import { toast } from "react-toastify";
import { Upload } from "tus-js-client";

const isFileImage = (file) => {
    return file && file['type'].split('/')[0] === 'image';
}

const uploadToTmpStorage = (file) => new Promise((resolve, reject) => {
    const upload = new Upload(file, {
        endpoint: constant.TMP_STORAGE_URL,
        retryDelays: [0, 1000, 3000, 5000],
        // always create a new upload, a previously stored one may be expired
        storeFingerprintForResuming: false,
        metadata: { filename: file.name, filetype: file.type },
        onError: reject,
        onSuccess: () => resolve(upload.url),
    });
    upload.start();
})

const RaffleImgFileUploader = ({setValid, setValue, url}) => {
    const [loading, setLoading] = useState(false)
    const upload_file = async (e) => {
        const file_value = e.target.files[0]
        // lets the user select the same file again after a failure
        e.target.value = ''
        if (loading || !file_value) return
        if (!isFileImage(file_value)) {
            toast("File type is not supported.")
            return
        }
        if (file_value.size > constant.FILE_SIZE_LIMITATION) {
            toast("File is too big")
            return
        }
        setLoading(true)
        try {
            const fileUrl = await uploadToTmpStorage(file_value)
            if (!fileUrl.startsWith(constant.TMP_STORAGE_URL))
                throw new Error(`Unexpected upload url ${fileUrl}`)
            setValue(`${constant.TMP_PREFIX}${fileUrl.substring(constant.TMP_STORAGE_URL.length)}`)
        } catch (error) {
            console.error(error)
            toast("Uploading the image failed. Please try again.")
        } finally {
            setLoading(false)
        }
    }
    setValid(!loading)
    return (
        <div className="col-md-3 col-xs-6">
            <form>
                <div className="mb-3 overflow-hidden">
                    <label className="upload-image">
                        <input
                            disabled={loading}
                            className={loading ? "pt-4 disabled" : "pt-4"}
                            type="file"
                            onChange={upload_file}/>
                    </label>
                    <img
                        src={url ? `${constant.TMP_STORAGE_URL}${url.substring(constant.TMP_PREFIX.length)}` : preview}
                        className='image-preview'
                        alt='raffle image preview'/>
                </div>
            </form>
        </div>
    )
};

export default RaffleImgFileUploader;
