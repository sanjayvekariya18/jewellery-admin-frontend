import React, { useEffect, useMemo, useState } from "react";
import PaginationTable, {
    usePaginationTable,
} from "../../../../components/UI/Pagination/PaginationTable";
import Swal from "sweetalert2";
import error400cover from "../../../../assets/no-data-found-page.png";
import { API, HELPER } from "../../../../services";
import { apiConfig } from "../../../../config";
import { Box, Button, Icon, IconButton, } from "@mui/material";
import ThemeDialog from "../../../../components/UI/Dialog/ThemeDialog";
import DisplayBanner from "./DisplayBanner";
import DisplaySlider from "./DisplaySlider";
import {
    formatHomeBannerPositionLabel,
    getHomeBannerSlotGuide,
} from "../../../../constants/bannerSizeGuide";

const isHomeMenu = (menuId) => menuId === "" || menuId === null || menuId === undefined;

const LinkUpModal = ({ open, togglePopup, menuId }) => {
    const [selectedLinkId, setSelectedLinkId] = useState("");

    const [openBanner, setOpenBanner] = useState(false);
    const [openSlider, setOpenSlider] = useState(false);
    // const [sliderModal, setSliderModal] = useState(false);

    // Banner Toggle model in a function
    // const bannerToggle = useCallback(() => {
    //     setBannerModal(false);
    // }, [bannerModal]);

    const togglePopupBanner = () => {
        setOpenBanner(!openBanner);
    };

    const togglePopupSlider = () => {
        if (openSlider) {

        }
        setOpenSlider(!openSlider);
    };
    // Slider Toggle model in a function
    // const sliderToggle = useCallback(() => {
    //     setSliderModal(false);
    // }, [sliderModal]);

    // Columns Define
    const COLUMNS = [
        { title: "Position" },
        { title: "Recommended Size" },
        { title: "Type" },
        { title: "Banner Image" },
        { title: "Slider Name" },
        { title: "Action" }
    ];


    const { state, setState, changeState, ...otherTableActionProps } =
        usePaginationTable({

        });
    // Paginate
    const paginate = () => {
        changeState("loader", true);
        // -------------Get Banner Api-----------------
        API.get(`${apiConfig.linkUp}?menuURL=${menuId}`)
            .then((res) => {
                setState({
                    ...state,
                    // total_items: res.count,
                    data: res,
                    loader: false,
                });
            })
            .catch(() => {
                setState({
                    ...state,
                    loader: false,
                });
            });
    };

    // ---------------Delete Link Up--------------------

    const onClickDelete = (link_up_id) => {
        Swal.fire({
            title: "Are You Sure",
            text: "Are you sure you want to remove this Link Up?",
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "green",
            cancelButtonColor: "red",
            cancelButtonText: "No",
            confirmButtonText: "Yes",
            customClass: {
                container: "custom-swal-container",
            },
            reverseButtons: true,
        }).then((result) => {
            if (result.isConfirmed) {
                API.destroy(`${apiConfig.deleteLinkUp}/${link_up_id}`)
                    .then((res) => {
                        HELPER.toaster.success("Deleted Successfully");
                        paginate();
                        // Close the SweetAlert modal
                    })
                    .catch((e) => HELPER.toaster.error(e.errors.message))
            }
        });
    };


    useEffect(() => {
        paginate();
    }, [state.page, state.rowsPerPage, state.order, state.orderby, openBanner, openSlider]);

    const rows = useMemo(() => {
        return state.data.map((item) => {
            const slotGuide = isHomeMenu(menuId) ? getHomeBannerSlotGuide(item.position) : null;
            return {
                item: item,
                columns: [
                    <span>
                        {isHomeMenu(menuId)
                            ? formatHomeBannerPositionLabel(item.position)
                            : item.position}
                    </span>,
                    <span style={{ fontSize: "12px", lineHeight: 1.4, color: "#555" }}>
                        {slotGuide ? (
                            <>
                                <strong style={{ color: "#222" }}>{slotGuide.recommended}</strong>
                                <div>{slotGuide.aspect}</div>
                            </>
                        ) : (
                            "—"
                        )}
                    </span>,
                    <span>{item.type}</span>,
                    <span>
                        {
                            item.Banner === null ? (
                                <Button
                                    style={{ width: "55%" }}
                                    variant="contained"
                                    className="back_color"
                                    onClick={() => {
                                        togglePopupBanner();
                                        // setOpenBanner(true)  
                                        setSelectedLinkId(item);
                                    }}
                                >
                                    Select Banner
                                </Button>

                            ) : (
                                <div onClick={() => { togglePopupBanner(); setSelectedLinkId(item); }}>
                                    <img

                                        className="table-image-display"
                                        src={HELPER.getImageUrl(item.Banner.image_url ? item.Banner.image_url : "")}
                                        alt="Banner"
                                        style={{ cursor: "pointer" }}
                                    />

                                    {/* {item.Banner.image_url && item.Banner.image_url.toLowerCase().match(/\.(mp4|3gpp|3gpp2|3gp2|mov|ogg|wmv|qt|avi)$/) ? (
                                    <video className="table-media-display" controls height={90} width={90}>
                                        <source src={HELPER.getImageUrl(item.Banner.image_url)} type="video/mp4" />
                                    </video>
                                ) : (
                                    <img
                                        className="table-image-display"
                                        src={HELPER.getImageUrl(item.Banner.image_url)}
                                        alt=""
                                    />
                                )} */}
                                </div>

                            )
                        }

                    </span >,
                    <div>
                        {
                            item.Slider === null ? (
                                <Button
                                    style={{ cursor: "pointer", width: "50%" }}
                                    variant="contained"
                                    className="back_color"
                                    onClick={() => { togglePopupSlider(); setSelectedLinkId(item); }}
                                >
                                    Select Slider
                                </Button>
                            ) : (<div onClick={() => { togglePopupSlider(); setSelectedLinkId(item) }}>{HELPER.isEmpty(item.Slider) ? "" : item.Slider.name}</div>)
                        }

                    </div>,
                    <IconButton onClick={(e) => onClickDelete(item.page_slider_banner_id)}>
                        <Icon color="error">delete</Icon>
                    </IconButton>
                ],
            };
        });
    }, [state.data, menuId]);

    document.title = "Link Up Page List ";
    return (
        <>
            <ThemeDialog
                title={"Link Up Model"}
                isOpen={open}
                onClose={() => {
                    togglePopup();
                }}
                // className="custom-swal-container"
                maxWidth="lg"
                actionBtns={
                    <Box>
                        <Button variant="contained" color="secondary" onClick={() => {
                            togglePopup();
                        }}>
                            Close
                        </Button>
                    </Box>
                }
            >
                
                    <PaginationTable
                        header={COLUMNS}
                        rows={rows}
                        totalItems={state.total_items || 0}
                        perPage={state.rowsPerPage}
                        activePage={state.page}
                        footerVisibility={false}
                        checkboxColumn={false}
                        selectedRows={state.selectedRows}
                        enableOrder={true}
                        isLoader={state.loader}
                        emptyTableImg={<img src={error400cover} width="400px" alt="" />}
                        {...otherTableActionProps}
                        orderBy={state.orderby}
                        order={state.order}
                    ></PaginationTable>
            </ThemeDialog>

            {openBanner &&
                (<DisplayBanner
                    open={openBanner}
                    togglePopup={() => {
                        togglePopupBanner();
                        // paginate();
                    }}
                    callBack={() => paginate(true)}
                    linkUp={selectedLinkId}
                />
                )}
            {openSlider &&
                (<DisplaySlider
                    open={openSlider}
                    // setModal={setSliderModal}
                    togglePopup={() => {
                        togglePopupSlider();
                        // paginate();
                    }}
                    callBack={() => paginate(true)}
                    linkUp={selectedLinkId} />
                )}

        </>


    );
}

export default LinkUpModal
