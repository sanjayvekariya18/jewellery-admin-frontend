import React, { useEffect, useState } from "react";
import { Box, Button } from "@mui/material";
import { API, HELPER } from "../../services";
import { apiConfig } from "../../config";
import ThemeDialog from "../../components/UI/Dialog/ThemeDialog";
import Validators from "../../components/validations/Validator";
import ReactSelect from "../../components/UI/ReactSelect";
import FileDrop from "../../components/UI/FileDrop";
import CommonButton from "../../components/UI/CommonButton";
import {
  extractBulkImportErrorState,
  flattenBulkImportMessages,
  getBulkImportSheetLabel,
} from "./bulkImportErrorDisplay";

const ProductBulkMasterDetails = ({ open, togglePopup, callBack }) => {
  const [errorModel, setErrorModel] = useState(false);
  const [err, setErr] = useState("");
  const [errorState, setErrorState] = useState({});
  const [category, setCategory] = useState([]);
  const [store, setStore] = useState("");
  const [isLoader, setIsLoader] = useState(false);
  const [formState, setFormState] = useState({ productData: null });
  const [selectedFile, setSelectedFile] = useState(null);
  const rules = {
    productData: "required",
  };

  // Fetch category data on component mount
  useEffect(() => {
    API.get(apiConfig.category).then((res) => {
      setCategory(res.rows);
    })
      .catch(() => { })
  }, []);

  // Map category data for ReactSelect component
  const _sortOptionsCategory = category.map((option) => ({
    label: option.name,
    value: option.id,
  }));

  // Handle file download
  const handleDownload = () => {
    if (store && category.length > 0) {
      const foundCategory = category.find((item) => item.id === store);
      if (foundCategory) {
        const categoryName = foundCategory.name;
        API.getExcel(apiConfig.productDownload.replace(":id", store))
          .then((res) => {
            const blob =
              res instanceof Blob
                ? res
                : new Blob([res], {
                    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                  });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            const fileName = `${categoryName} Template.xlsx`;
            link.setAttribute("download", fileName);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
          })
          .catch((error) => {
            console.error("Error downloading file:", error);
            HELPER.toaster.error(
              error?.errors?.message || "Failed to download template."
            );
          });
      }
    }
  };

  // Handle file upload submit
  const handleSubmit = () => {
    setIsLoader(true);
    if (selectedFile) {
      // setIsLoader(true);
      const formData = new FormData();
      formData.append("productData", selectedFile);

      API.post(apiConfig.productBulk, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        skipErrorToaster: true,
      })
        .then((res) => {
          HELPER.toaster.success("ProductData added successfully");
          togglePopup();
          callBack();
        })
        .catch((error) => {
          // Show bulk validation/duplicate errors only in the existing error modal.
          const parsed = extractBulkImportErrorState(error);
          setErrorState(parsed.errorState || {});
          setErr(parsed.err || "");
          setErrorModel(true);
        })
        .finally(() => {
          setIsLoader(false);
        });
    }
  };

  const onFileSelected = (selectedFile) => {
    setSelectedFile(selectedFile);
  };

  return (
    <Validators formData={formState} rules={rules}>
      {({ onSubmit, errors, resetValidation }) => (
        <ThemeDialog
          title="Add Product Bulk"
          maxWidth="sm"
          isOpen={open}
          onClose={() => {
            togglePopup();
            resetValidation();
          }}
          actionBtns={
            <>
              <Box>
                <Button
                  style={{ marginLeft: "0px" }}
                  type="submit"
                  variant="contained"
                  color="primary"
                  onClick={handleDownload}
                  disabled={!store}
                >
                  Download
                </Button>
                <Button
                  style={{ marginLeft: "20px" }}
                  variant="outlined"
                  color="secondary"
                  onClick={() => {
                    togglePopup();
                    resetValidation();
                    setFormState({ productData: null });
                  }}
                >
                  Cancel
                </Button>
                {/* <Button
                  disabled={selectedFile === null ? true : false}
                  style={{ marginLeft: "20px" }}
                  type="submit"
                  variant="contained"
                  color="success"
                  onClick={handleSubmit}
                >
                  Save
                </Button> */}
                <CommonButton
                  disabled={selectedFile === null ? true : false}
                  style={{ marginLeft: "20px" }}
                  loader={isLoader}
                  type="submit"
                  variant="contained"
                  color="success"
                  onClick={handleSubmit}
                >
                  Save
                </CommonButton>
              </Box>
              <ThemeDialog
                isOpen={errorModel}
                onClose={() => setErrorModel(false)}
                title="Import could not be completed"
                maxWidth="sm"
                actionBtns={
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => {
                      setErrorModel(false);
                      togglePopup();
                    }}
                  >
                    Close
                  </Button>
                }
              >
                <div>
                  <p style={{ marginTop: 0, marginBottom: "14px", color: "#444" }}>
                    Please fix the issues below in your Excel file and upload again.
                  </p>
                  {Object.entries(errorState).map(([sheetKey, sheetErrors]) => {
                    const rowItems = flattenBulkImportMessages(sheetErrors);
                    if (!rowItems.length) return null;
                    return (
                      <div
                        key={sheetKey}
                        style={{
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          marginBottom: "12px",
                          overflow: "hidden",
                        }}
                      >
                        <h3
                          style={{
                            margin: 0,
                            padding: "10px 12px",
                            background: "#f8fafc",
                            borderBottom: "1px solid #e5e7eb",
                            fontSize: "15px",
                            fontWeight: 600,
                            color: "#0f172a",
                          }}
                        >
                          {getBulkImportSheetLabel(sheetKey)}
                        </h3>
                        <div style={{ padding: "10px 12px 4px" }}>
                          {rowItems.map((item, idx) => (
                            <div key={`${sheetKey}-${item.rowLabel}-${idx}`} style={{ marginBottom: "10px" }}>
                              <div
                                style={{
                                  fontSize: "14px",
                                  fontWeight: 600,
                                  color: "#b91c1c",
                                  marginBottom: "4px",
                                }}
                              >
                                {item.rowLabel}
                              </div>
                              <ul style={{ margin: 0, paddingLeft: "18px" }}>
                                {item.messages.map((message, messageIdx) => (
                                  <li
                                    key={`${sheetKey}-${idx}-${messageIdx}`}
                                    style={{
                                      fontSize: "14px",
                                      lineHeight: 1.45,
                                      color: "#334155",
                                      marginBottom: "4px",
                                    }}
                                  >
                                    {message}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {err ? (
                    <p style={{ fontSize: "15px", fontWeight: 500, color: "#b91c1c", marginBottom: 0 }}>
                      {typeof err === "string" ? err : "Please check your Excel sheet and try again."}
                    </p>
                  ) : null}
                </div>
              </ThemeDialog>
            </>
          }
        >
          <Box>
            <div>
              <ReactSelect
                label={"Category"}
                placeholder="Select Category"
                options={_sortOptionsCategory}
                value={_sortOptionsCategory.find(
                  (option) => option.value === store
                )}
                onChange={(selectedSort) => {
                  const selectedId = selectedSort.target.value;
                  setStore(selectedId);
                }}
                name="choices-multi-default"
              />
            </div>
            <p
              style={{
                margin: "10px 0 14px",
                fontSize: "13px",
                lineHeight: 1.45,
                color: "#475569",
              }}
            >
              Tip: Download a fresh template first. On the Diamond sheet, Origin must be{" "}
              <strong>Natural</strong> or <strong>Lab</strong> only (use the dropdown), and{" "}
              <strong>carat</strong> is the total carat weight for that line. Example: total 1.00 carat with 10 diamonds → carat <strong>1</strong>, noOfDiamond <strong>10</strong>.
              {" "}
              Set <strong>isMultiProduct = N</strong> for finished jewellery that should show on shop-all (e.g. Hoop Earrings). Use <strong>Y</strong> only for Make Your Own settings.
              Open the Instructions sheet in the file for full guidance.
            </p>
            <FileDrop
              onFileSelected={onFileSelected}
              accept={[
                ".xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              ]}
              icon="cloud_upload"
              label="Drag & drop an Excel file here, or click to select one"
            />
          </Box>
          <div>
            {isLoader === true ? <div style={{ marginTop: "20px", textAlign: "center" }}>
              <img
                src="../../../../../../assets/loading.gif"
                alt=""
                srcSet=""
                height={28}
                width={28}
              />
            </div> : null}
          </div>
        </ThemeDialog>
      )}
    </Validators>
  );
};

export default ProductBulkMasterDetails;
